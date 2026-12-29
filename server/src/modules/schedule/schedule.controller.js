const prisma = require("../../config/prisma");
const {
  bacaTanggal,
  kunci,
  rentang,
  tambahHari,
} = require("../../utils/tanggal");
const { BookingError } = require("../booking/booking.service");
const { buatDenah } = require("../booking/denahKursi");

const sukses = (res, data, code = 200) =>
  res.status(code).json({ success: true, data });
const gagal = (res, msg, code = 400) =>
  res.status(code).json({ success: false, message: msg });

// Ubah query string jadi id angka; hasilnya null kalau bukan bilangan bulat positif
const toId = (v) => {
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : null;
};

// GET /api/schedules?origin=&destination=&date=YYYY-MM-DD&type=PENUMPANG|BARANG
// Hanya menampilkan jadwal yang masih bisa dipesan
exports.search = async (req, res) => {
  try {
    const { origin, destination, date, type = "PENUMPANG" } = req.query;
    const now = new Date();

    const where = {
      status: { notIn: ["CANCELLED", "DEPARTED"] }, // buang yang batal / sudah berangkat
      departureAt: { gt: now }, // buang yang jamnya sudah lewat
    };

    // Kuota yang dicek tergantung jenis pemesanan
    if (type === "PENUMPANG") where.availableSeats = { gt: 0 };
    else if (type === "BARANG") where.availableCargoKg = { gt: 0 };
    else return gagal(res, "type harus PENUMPANG atau BARANG");

    if (origin || destination) {
      where.route = {};
      if (origin) {
        const id = toId(origin);
        if (!id) return gagal(res, "origin harus berupa id pelabuhan");
        where.route.originPortId = id;
      }
      if (destination) {
        const id = toId(destination);
        if (!id) return gagal(res, "destination harus berupa id pelabuhan");
        where.route.destPortId = id;
      }
    }

    if (date) {
      const awal = new Date(`${date}T00:00:00+07:00`);
      const akhir = new Date(`${date}T23:59:59.999+07:00`);
      if (isNaN(awal)) return gagal(res, "Format date harus YYYY-MM-DD");
      // Kalau tanggalnya hari ini, mulai dari jam sekarang, bukan dari 00:00
      where.departureAt = { gte: awal > now ? awal : now, lte: akhir };
    }

    const data = await prisma.schedule.findMany({
      where,
      orderBy: { departureAt: "asc" },
      include: {
        ship: true,
        route: { include: { origin: true, destination: true } },
      },
    });
    sukses(res, data);
  } catch (e) {
    gagal(res, e.message, 500);
  }
};

// GET /api/schedules/:id
exports.detail = async (req, res) => {
  try {
    const id = toId(req.params.id);
    if (!id) return gagal(res, "id jadwal harus berupa angka");
    const s = await prisma.schedule.findUnique({
      where: { id },
      include: {
        ship: true,
        route: { include: { origin: true, destination: true } },
      },
    });
    if (!s) return gagal(res, "Jadwal tidak ditemukan", 404);
    sukses(res, s);
  } catch (e) {
    gagal(res, e.message, 500);
  }
};

// --- Data master (ADMIN) ---
const crud = (model, wajib) => ({
  list: async (req, res) => sukses(res, await prisma[model].findMany()),
  create: async (req, res) => {
    const kurang = wajib.filter(
      (f) => req.body[f] === undefined || req.body[f] === "",
    );
    if (kurang.length) return gagal(res, `Field wajib: ${kurang.join(", ")}`);
    try {
      sukses(res, await prisma[model].create({ data: req.body }), 201);
    } catch (e) {
      gagal(res, e.message);
    }
  },
  update: async (req, res) => {
    try {
      sukses(
        res,
        await prisma[model].update({
          where: { id: Number(req.params.id) },
          data: req.body,
        }),
      );
    } catch (e) {
      gagal(res, "Data tidak ditemukan atau tidak valid", 404);
    }
  },
  remove: async (req, res) => {
    try {
      await prisma[model].delete({ where: { id: Number(req.params.id) } });
      sukses(res, { id: Number(req.params.id) });
    } catch (e) {
      gagal(res, "Tidak bisa dihapus (masih dipakai data lain)", 409);
    }
  },
});

exports.port = crud("port", ["code", "name", "city"]);
exports.ship = crud("ship", ["name", "seatCapacity"]);
exports.route = crud("route", [
  "originPortId",
  "destPortId",
  "durationMinutes",
  "basePrice",
]);

// Jadwal pakai create & update khusus (di bawah), hapusnya tetap dari crud
exports.schedule = {
  ...crud("schedule", []),
  create: createSchedule,
  update: updateSchedule,
};

const STATUS = ["ON_TIME", "DELAYED", "CANCELLED", "DEPARTED"];

// Dipakai saat menambah dan mengubah jadwal. Hasilnya { error } atau { data }
function periksaJam(route, { departureAt, transitAt, arrivalAt }) {
  const dep = new Date(departureAt ?? NaN);
  const arr = new Date(arrivalAt ?? NaN);
  if (isNaN(dep) || isNaN(arr)) return { error: "Format tanggal tidak valid" };
  if (arr <= dep) return { error: "arrivalAt harus setelah departureAt" };

  // Rute transit wajib punya jam kapal jalan dari tempat transit
  let transit = null;
  if (route.transitVehicle) {
    transit = new Date(transitAt ?? NaN);
    if (isNaN(transit) || transit <= dep || transit >= arr)
      return {
        error: "transitAt wajib diisi, di antara departureAt dan arrivalAt",
      };
  }
  return { data: { departureAt: dep, transitAt: transit, arrivalAt: arr } };
}

// Kapal tidak mungkin sudah berangkat kalau harinya saja belum tiba
const belumHarinya = (status, departureAt) =>
  status === "DEPARTED" && kunci(departureAt) > kunci(new Date());
const PESAN_BELUM_HARINYA =
  "Belum bisa ditandai berangkat, tanggal keberangkatannya belum tiba";

// POST /api/admin/schedules
// availableSeats & availableCargoKg boleh dikosongkan -> otomatis ikut kapasitas kapal
async function createSchedule(req, res) {
  const kosong = (v) => v === undefined || v === null || v === "";
  try {
    const { shipId, routeId } = req.body;
    const kurang = ["shipId", "routeId", "departureAt", "arrivalAt"].filter(
      (f) => kosong(req.body[f]),
    );
    if (kurang.length) return gagal(res, `Field wajib: ${kurang.join(", ")}`);

    const ship = await prisma.ship.findUnique({
      where: { id: toId(shipId) ?? 0 },
    });
    if (!ship) return gagal(res, "Kapal tidak ditemukan", 404);
    const route = await prisma.route.findUnique({
      where: { id: toId(routeId) ?? 0 },
    });
    if (!route) return gagal(res, "Rute tidak ditemukan", 404);

    const { error, data: waktu } = periksaJam(route, req.body);
    if (error) return gagal(res, error);
    if (waktu.departureAt <= new Date())
      return gagal(res, "Jam berangkat sudah lewat");
    const kembar = await prisma.schedule.findFirst({
      where: {
        shipId: ship.id,
        routeId: route.id,
        departureAt: waktu.departureAt,
        status: { not: "CANCELLED" },
      },
    });
    if (kembar)
      return gagal(res, "Jadwal kapal ini di jam yang sama sudah ada", 409);

    // Kalau tidak diisi, kuota = kapasitas penuh kapal
    const seats = kosong(req.body.availableSeats)
      ? ship.seatCapacity
      : Number(req.body.availableSeats);
    const cargo = kosong(req.body.availableCargoKg)
      ? ship.cargoCapacityKg
      : Number(req.body.availableCargoKg);
    if (!Number.isInteger(seats) || seats < 0 || seats > ship.seatCapacity)
      return gagal(res, `availableSeats harus 0 - ${ship.seatCapacity}`);
    if (!Number.isInteger(cargo) || cargo < 0 || cargo > ship.cargoCapacityKg)
      return gagal(res, `availableCargoKg harus 0 - ${ship.cargoCapacityKg}`);

    const data = await prisma.schedule.create({
      data: {
        shipId: ship.id,
        routeId: route.id,
        ...waktu,
        availableSeats: seats,
        availableCargoKg: cargo,
      },
    });
    sukses(res, data, 201);
  } catch (e) {
    gagal(res, e.message, 500);
  }
}

// PUT /api/admin/schedules/:id  { departureAt, transitAt, arrivalAt, status }
// Kapal, rute, dan kuota tidak bisa diubah karena sudah dipakai pesanan
async function updateSchedule(req, res) {
  try {
    const id = toId(req.params.id);
    const lama =
      id &&
      (await prisma.schedule.findUnique({
        where: { id },
        include: { route: true },
      }));
    if (!lama) return gagal(res, "Jadwal tidak ditemukan", 404);

    // Yang tidak dikirim memakai nilai lama
    const isi = { ...lama, ...req.body };
    const { error, data: waktu } = periksaJam(lama.route, isi);
    if (error) return gagal(res, error);
    if (!STATUS.includes(isi.status)) return gagal(res, "Status tidak valid");
    if (belumHarinya(isi.status, waktu.departureAt))
      return gagal(res, PESAN_BELUM_HARINYA);
    const pindahJam = +waktu.departureAt !== +lama.departureAt;
    if (pindahJam && waktu.departureAt <= new Date())
      return gagal(res, "Jam berangkat sudah lewat");

    sukses(
      res,
      await prisma.schedule.update({
        where: { id },
        data: { ...waktu, status: isi.status },
      }),
    );
  } catch (e) {
    gagal(res, e.message, 500);
  }
}

// PATCH /api/admin/schedules/:id/status
exports.updateStatus = async (req, res) => {
  const { status } = req.body;
  if (!STATUS.includes(status)) return gagal(res, "Status tidak valid");
  try {
    const jadwal = await prisma.schedule.findUnique({
      where: { id: Number(req.params.id) },
    });
    if (jadwal && belumHarinya(status, jadwal.departureAt))
      return gagal(res, PESAN_BELUM_HARINYA);
    sukses(
      res,
      await prisma.schedule.update({
        where: { id: Number(req.params.id) },
        data: { status },
      }),
    );
  } catch (e) {
    gagal(res, "Jadwal tidak ditemukan", 404);
  }
};

// --- Petugas ---
// GET /api/petugas/schedules/today?date=YYYY-MM-DD (date opsional, default hari ini WIB)
// Daftar jadwal 1 hari untuk keperluan check-in di pelabuhan
exports.todayForPetugas = async (req, res) => {
  try {
    // "en-CA" menghasilkan format YYYY-MM-DD, dihitung di zona waktu WIB
    const hariIni = new Date().toLocaleDateString("en-CA", {
      timeZone: "Asia/Jakarta",
    });
    const date = req.query.date || hariIni;
    const awal = new Date(`${date}T00:00:00+07:00`);
    const akhir = new Date(`${date}T23:59:59.999+07:00`);
    if (isNaN(awal)) return gagal(res, "Format date harus YYYY-MM-DD");

    const data = await prisma.schedule.findMany({
      where: {
        departureAt: { gte: awal, lte: akhir },
        status: { not: "CANCELLED" },
      },
      orderBy: { departureAt: "asc" },
      include: {
        ship: true,
        route: { include: { origin: true, destination: true } },
        // jumlah booking yang sudah bayar / sudah check-in
        _count: {
          select: {
            bookings: { where: { status: { in: ["PAID", "CHECKED_IN"] } } },
          },
        },
      },
    });
    sukses(res, { date, schedules: data });
  } catch (e) {
    gagal(res, e.message, 500);
  }
};

// --- Admin ---
// GET /api/admin/schedules?page=1&limit=10&status=ON_TIME&routeId=1&date=YYYY-MM-DD
// Semua jadwal (termasuk yang batal / sudah lewat), dengan pagination.
// Kalau date diisi, urutannya dari jam paling pagi
exports.adminList = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
    const { status, routeId } = req.query;

    const where = {};
    if (status) {
      if (!STATUS.includes(status)) return gagal(res, "Status tidak valid");
      where.status = status;
    }
    if (routeId) {
      const id = toId(routeId);
      if (!id) return gagal(res, "routeId harus berupa angka");
      where.routeId = id;
    }
    const date = bacaTanggal(req.query.date, "date");
    if (date) where.departureAt = rentang(date);

    // count & findMany dijalankan bareng dalam satu transaksi
    const [total, items] = await prisma.$transaction([
      prisma.schedule.count({ where }),
      prisma.schedule.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { departureAt: date ? "asc" : "desc" },
        include: {
          ship: true,
          route: { include: { origin: true, destination: true } },
          // pesanan yang masih berlaku, untuk peringatan sebelum membatalkan jadwal
          _count: {
            select: {
              bookings: {
                where: { status: { in: ["PENDING", "PAID", "CHECKED_IN"] } },
              },
            },
          },
        },
      }),
    ]);

    sukses(res, {
      items,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (e) {
    gagal(res, e.message, e instanceof BookingError ? e.status : 500);
  }
};

// GET /api/admin/schedules/week?start=YYYY-MM-DD
// Jumlah jadwal per hari selama 7 hari mulai tanggal start (default hari ini)
exports.adminWeek = async (req, res) => {
  try {
    const start = bacaTanggal(req.query.start, "start", kunci(new Date()));
    const jadwal = await prisma.schedule.findMany({
      where: { departureAt: rentang(start, tambahHari(start, 6)) },
      select: { departureAt: true, status: true },
    });
    const hari = Array.from({ length: 7 }, (_, i) => ({
      date: tambahHari(start, i),
      trips: 0,
      cancelled: 0,
    }));
    for (const j of jadwal) {
      const h = hari.find((x) => x.date === kunci(j.departureAt));
      if (j.status === "CANCELLED") h.cancelled++;
      else h.trips++;
    }
    sukses(res, hari);
  } catch (e) {
    gagal(res, e.message, e instanceof BookingError ? e.status : 500);
  }
};

// GET /api/admin/schedules/options
// Pilihan kapal & rute untuk form jadwal. route.schedules = jadwal terakhir tiap kapal
// di rute itu, dipakai form untuk mengisi jam transit dan jam tiba
exports.adminOptions = async (req, res) => {
  try {
    const [ships, routes] = await Promise.all([
      prisma.ship.findMany({ orderBy: { id: "asc" } }),
      prisma.route.findMany({
        orderBy: { id: "asc" },
        include: {
          origin: true,
          destination: true,
          schedules: {
            distinct: ["shipId"],
            orderBy: { departureAt: "desc" },
            select: {
              shipId: true,
              departureAt: true,
              transitAt: true,
              arrivalAt: true,
            },
          },
        },
      }),
    ]);
    sukses(res, { ships, routes });
  } catch (e) {
    gagal(res, e.message, 500);
  }
};

// GET /api/armada
// Rincian tiap kapal untuk halaman Cari Tiket. Jam, hari, dan lama perjalanan
// dirangkum dari jadwal yang akan datang, jadi selalu sama dengan yang bisa dipesan
exports.armada = async (req, res) => {
  try {
    const [ships, jadwal] = await Promise.all([
      prisma.ship.findMany({ orderBy: { id: "asc" } }),
      prisma.schedule.findMany({
        where: {
          status: { notIn: ["CANCELLED", "DEPARTED"] },
          departureAt: { gt: new Date() },
        },
        orderBy: { routeId: "asc" },
        select: {
          shipId: true,
          departureAt: true,
          arrivalAt: true,
          route: { include: { origin: true, destination: true } },
        },
      }),
    ]);

    const data = ships.map((ship) => {
      const denah = buatDenah(ship);
      const rute = new Map();
      for (const j of jadwal.filter((x) => x.shipId === ship.id)) {
        const r = rute.get(j.route.id) || {
          origin: j.route.origin.city,
          destination: j.route.destination.city,
          price: j.route.basePrice,
          transitVehicle: j.route.transitVehicle,
          transitFrom: j.route.transitFrom,
          transitTo: j.route.transitTo,
          times: new Set(),
          days: new Set(), // 0 = Minggu ... 6 = Sabtu
          minutes: new Set(),
        };
        r.times.add(
          j.departureAt.toLocaleTimeString("en-GB", {
            timeZone: "Asia/Jakarta",
            hour: "2-digit",
            minute: "2-digit",
          }),
        );
        r.days.add(new Date(`${kunci(j.departureAt)}T00:00:00Z`).getUTCDay());
        r.minutes.add(Math.round((j.arrivalAt - j.departureAt) / 60000));
        rute.set(j.route.id, r);
      }
      return {
        id: ship.id,
        name: ship.name,
        seatCapacity: ship.seatCapacity,
        cargoCapacityKg: ship.cargoCapacityKg,
        cabin: Boolean(denah[0]?.level), // true = tempat tidur, bukan kursi
        decks: Math.max(...denah.map((k) => k.deck)),
        seatsPerRow: Math.max(...denah.map((k) => k.column)) + 1,
        routes: [...rute.values()].map(({ times, days, minutes, ...r }) => ({
          ...r,
          times: [...times].sort(),
          days: [...days].sort(),
          minMinutes: Math.min(...minutes),
          maxMinutes: Math.max(...minutes),
        })),
      };
    });
    sukses(res, data);
  } catch (e) {
    gagal(res, e.message, 500);
  }
};
