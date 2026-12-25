const prisma = require("../../config/prisma");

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

// Jadwal pakai create khusus (createSchedule di bawah), sisanya tetap dari crud
exports.schedule = {
  ...crud("schedule", []),
  create: createSchedule,
};

// POST /api/admin/schedules
// availableSeats & availableCargoKg boleh dikosongkan -> otomatis ikut kapasitas kapal
async function createSchedule(req, res) {
  const kosong = (v) => v === undefined || v === null || v === "";
  try {
    const { shipId, routeId, departureAt, arrivalAt } = req.body;
    const kurang = ["shipId", "routeId", "departureAt", "arrivalAt"].filter(
      (f) => kosong(req.body[f]),
    );
    if (kurang.length) return gagal(res, `Field wajib: ${kurang.join(", ")}`);

    const dep = new Date(departureAt);
    const arr = new Date(arrivalAt);
    if (isNaN(dep) || isNaN(arr))
      return gagal(res, "Format tanggal tidak valid");
    if (arr <= dep) return gagal(res, "arrivalAt harus setelah departureAt");

    const ship = await prisma.ship.findUnique({
      where: { id: toId(shipId) ?? 0 },
    });
    if (!ship) return gagal(res, "Kapal tidak ditemukan", 404);
    const route = await prisma.route.findUnique({
      where: { id: toId(routeId) ?? 0 },
    });
    if (!route) return gagal(res, "Rute tidak ditemukan", 404);

    // Rute transit wajib punya jam kapal jalan dari tempat transit
    let transit = null;
    if (route.transitVehicle) {
      transit = new Date(req.body.transitAt ?? NaN);
      if (isNaN(transit) || transit <= dep || transit >= arr)
        return gagal(
          res,
          "transitAt wajib diisi, di antara departureAt dan arrivalAt",
        );
    }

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
        departureAt: dep,
        transitAt: transit,
        arrivalAt: arr,
        availableSeats: seats,
        availableCargoKg: cargo,
      },
    });
    sukses(res, data, 201);
  } catch (e) {
    gagal(res, e.message, 500);
  }
}

// PATCH /api/admin/schedules/:id/status
exports.updateStatus = async (req, res) => {
  const { status } = req.body;
  if (!["ON_TIME", "DELAYED", "CANCELLED", "DEPARTED"].includes(status))
    return gagal(res, "Status tidak valid");
  try {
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
// GET /api/admin/schedules?page=1&limit=10&status=ON_TIME&routeId=1
// Semua jadwal (termasuk yang batal / sudah lewat), dengan pagination
exports.adminList = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 10));
    const { status, routeId } = req.query;

    const where = {};
    if (status) {
      if (!["ON_TIME", "DELAYED", "CANCELLED", "DEPARTED"].includes(status))
        return gagal(res, "Status tidak valid");
      where.status = status;
    }
    if (routeId) {
      const id = toId(routeId);
      if (!id) return gagal(res, "routeId harus berupa angka");
      where.routeId = id;
    }

    // count & findMany dijalankan bareng dalam satu transaksi
    const [total, items] = await prisma.$transaction([
      prisma.schedule.count({ where }),
      prisma.schedule.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { departureAt: "desc" },
        include: {
          ship: true,
          route: { include: { origin: true, destination: true } },
        },
      }),
    ]);

    sukses(res, {
      items,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (e) {
    gagal(res, e.message, 500);
  }
};
