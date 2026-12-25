const crypto = require("crypto");
const prisma = require("../../config/prisma");
const { buatDenah } = require("./denahKursi");

const BATAS_BAYAR_MENIT = 15; // lewat dari ini, booking yang belum dibayar hangus
const TARIF_BARANG_PER_KG = 5000;
const PEMBAGI_VOLUME = 5000; // berat volume (kg) = p x l x t (cm) / 5000

// Error yang pesannya aman ditampilkan ke user
class BookingError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}
exports.BookingError = BookingError;

const sertakan = {
  passengers: true,
  cargoItems: true,
  payment: true,
  refunds: true,
  schedule: {
    include: {
      ship: true,
      route: { include: { origin: true, destination: true } },
    },
  },
};

// Contoh: PX-20270110-7KQ2M. Tanpa huruf O/I dan angka 0/1 supaya tidak salah baca
function buatKode(type) {
  const huruf = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const tanggal = new Date()
    .toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" })
    .replaceAll("-", "");
  let acak = "";
  for (let i = 0; i < 5; i++) acak += huruf[crypto.randomInt(huruf.length)];
  return `${type === "PENUMPANG" ? "PX" : "CG"}-${tanggal}-${acak}`;
}

// Barang ringan tapi besar dihitung dari ukurannya, dibulatkan ke atas per kg
function beratHitung(item) {
  const beratVolume =
    (item.lengthCm * item.widthCm * item.heightCm) / PEMBAGI_VOLUME;
  return Math.ceil(Math.max(item.weightKg, beratVolume));
}

// Kuota yang dipakai sebuah booking. Dipakai saat mengurangi DAN mengembalikan kuota
function pemakaianKuota({ type, passengers = [], cargoItems = [] }) {
  return type === "PENUMPANG"
    ? { kolom: "availableSeats", banyak: passengers.length }
    : {
        kolom: "availableCargoKg",
        banyak: cargoItems.reduce((total, i) => total + beratHitung(i), 0),
      };
}

const kembalikanKuota = (tx, booking) => {
  const { kolom, banyak } = pemakaianKuota(booking);
  return tx.schedule.update({
    where: { id: booking.scheduleId },
    data: { [kolom]: { increment: banyak } },
  });
};

// Nomor kursi yang sedang dipakai. Booking batal/hangus tidak dihitung,
// jadi kursinya otomatis kosong lagi
async function kursiTerisi(db, scheduleId) {
  const penumpang = await db.passenger.findMany({
    where: {
      seatNumber: { not: null },
      booking: {
        scheduleId,
        status: { in: ["PENDING", "PAID", "CHECKED_IN"] },
      },
    },
    select: { seatNumber: true },
  });
  return new Set(penumpang.map((p) => p.seatNumber));
}

// Dipanggil setelah kuota dikurangi: baris jadwalnya sedang terkunci, jadi pesanan
// lain untuk jadwal yang sama menunggu dan tidak bisa menyerobot kursi
async function pastikanKursiKosong(tx, jadwal, passengers) {
  const diminta = passengers.map((p) => p.seatNumber);
  const denah = new Set(
    buatDenah(jadwal.ship.seatCapacity).map((k) => k.number),
  );
  const tidakAda = diminta.filter((k) => !denah.has(k));
  if (tidakAda.length)
    throw new BookingError(
      `Kursi ${tidakAda.join(", ")} tidak ada di kapal ini`,
    );

  const terisi = await kursiTerisi(tx, jadwal.id);
  const bentrok = diminta.filter((k) => terisi.has(k));
  if (bentrok.length)
    throw new BookingError(
      `Kursi ${bentrok.join(", ")} baru saja diambil, silakan pilih kursi lain`,
      409,
    );
}

// Denah kursi satu jadwal beserta status terisinya
exports.denahJadwal = async (scheduleId) => {
  const jadwal = await prisma.schedule.findUnique({
    where: { id: scheduleId },
    include: { ship: true },
  });
  if (!jadwal) throw new BookingError("Jadwal tidak ditemukan", 404);

  const terisi = await kursiTerisi(prisma, scheduleId);
  return {
    scheduleId,
    shipName: jadwal.ship.name,
    availableSeats: jadwal.availableSeats,
    seats: buatDenah(jadwal.ship.seatCapacity).map((k) => ({
      ...k,
      taken: terisi.has(k.number),
    })),
  };
};

// Semua langkah ada di satu transaksi: kalau satu gagal, semuanya dibatalkan
async function buatBooking(userId, { scheduleId, type, isi, hitungHarga }) {
  const { kolom, banyak } = pemakaianKuota({ type, ...isi });

  const jalankan = () =>
    prisma.$transaction(
      async (tx) => {
        // Cek kuota dan kurangi dalam SATU perintah, jadi dua orang yang memesan
        // bersamaan tidak mungkin sama-sama mendapat kursi terakhir
        const { count } = await tx.schedule.updateMany({
          where: {
            id: scheduleId,
            status: { in: ["ON_TIME", "DELAYED"] },
            departureAt: { gt: new Date() },
            [kolom]: { gte: banyak },
          },
          data: { [kolom]: { decrement: banyak } },
        });

        const jadwal = await tx.schedule.findUnique({
          where: { id: scheduleId },
          include: { route: true, ship: true },
        });
        if (count === 0) {
          if (!jadwal) throw new BookingError("Jadwal tidak ditemukan", 404);
          if (jadwal[kolom] < banyak) {
            const satuan = type === "PENUMPANG" ? "kursi" : "kg";
            throw new BookingError(
              `Kuota tidak cukup. Tersisa ${jadwal[kolom]} ${satuan}, dibutuhkan ${banyak} ${satuan}`,
              409,
            );
          }
          throw new BookingError("Jadwal ini sudah tidak bisa dipesan", 409);
        }

        if (type === "PENUMPANG")
          await pastikanKursiKosong(tx, jadwal, isi.passengers);

        const { totalPrice, data } = hitungHarga(jadwal);
        return tx.booking.create({
          data: {
            code: buatKode(type),
            userId,
            scheduleId,
            type,
            totalPrice,
            expiredAt: new Date(Date.now() + BATAS_BAYAR_MENIT * 60 * 1000),
            ...data,
          },
          include: sertakan,
        });
      },
      {
        maxWait: 10000,
        timeout: 10000,
        // Setelah menunggu giliran, transaksi harus melihat data terbaru
        isolationLevel: "ReadCommitted",
      },
    );

  // P2002 = kode kebetulan kembar, P2034 = transaksi bentrok. Dua-duanya aman diulang
  for (let sisa = 2; ; sisa--) {
    try {
      return await jalankan();
    } catch (e) {
      if (sisa === 0 || !["P2002", "P2034"].includes(e.code)) throw e;
    }
  }
}

exports.buatBookingPenumpang = (userId, { scheduleId, passengers }) =>
  buatBooking(userId, {
    scheduleId,
    type: "PENUMPANG",
    isi: { passengers },
    // Harga selalu dihitung di server, tidak pernah diambil dari kiriman client
    hitungHarga: (jadwal) => ({
      totalPrice: jadwal.route.basePrice * passengers.length,
      data: { passengers: { create: passengers } },
    }),
  });

exports.buatBookingBarang = (userId, { scheduleId, cargoItems }) =>
  buatBooking(userId, {
    scheduleId,
    type: "BARANG",
    isi: { cargoItems },
    hitungHarga: () => {
      const items = cargoItems.map((i) => ({
        ...i,
        price: beratHitung(i) * TARIF_BARANG_PER_KG,
      }));
      return {
        totalPrice: items.reduce((total, i) => total + i.price, 0),
        data: { cargoItems: { create: items } },
      };
    },
  });

exports.daftarBooking = (userId) =>
  prisma.booking.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: sertakan,
  });

exports.detailBooking = async (code, userId) => {
  const booking = await prisma.booking.findUnique({
    where: { code },
    include: sertakan,
  });
  // Booking milik orang lain dijawab sama seperti tidak ada
  if (!booking || booking.userId !== userId)
    throw new BookingError("Booking tidak ditemukan", 404);
  return booking;
};

// Aturan refund: >= 24 jam sebelum berangkat 100%, >= 12 jam 50%, di bawah itu ditolak.
// Kalau kapalnya yang batal, selalu 100%
function persenRefund(jadwal) {
  if (jadwal.status === "CANCELLED") return 100;
  const sisaJam = (jadwal.departureAt - Date.now()) / (60 * 60 * 1000);
  if (jadwal.status !== "DEPARTED" && sisaJam >= 24) return 100;
  if (jadwal.status !== "DEPARTED" && sisaJam >= 12) return 50;
  throw new BookingError(
    "Pesanan yang sudah dibayar hanya bisa dibatalkan paling lambat 12 jam sebelum berangkat",
    409,
  );
}

exports.batalkanBooking = async (code, userId, reason) => {
  const booking = await exports.detailBooking(code, userId);
  if (!["PENDING", "PAID"].includes(booking.status))
    throw new BookingError(
      `Pesanan berstatus ${booking.status} tidak bisa dibatalkan`,
      409,
    );

  const sudahBayar = booking.status === "PAID";
  const persen = sudahBayar ? persenRefund(booking.schedule) : 0;

  await prisma.$transaction(async (tx) => {
    // Status dicek lagi di sini, supaya kuota tidak dikembalikan dua kali
    // kalau tombol batal ditekan dua kali atau bersamaan dengan job hangus
    const { count } = await tx.booking.updateMany({
      where: { id: booking.id, status: booking.status },
      data: { status: "CANCELLED" },
    });
    if (count === 0)
      throw new BookingError(
        "Status pesanan baru saja berubah, muat ulang halaman",
        409,
      );

    await kembalikanKuota(tx, booking);
    if (sudahBayar)
      await tx.refund.create({
        data: {
          bookingId: booking.id,
          amount: Math.floor((booking.totalPrice * persen) / 100),
          reason,
        },
      });
  });
  return exports.detailBooking(code, userId);
};

// Dipanggil job tiap menit. Mengembalikan jumlah booking yang dihanguskan
exports.hanguskanBooking = async () => {
  const lewat = await prisma.booking.findMany({
    where: { status: "PENDING", expiredAt: { lt: new Date() } },
    include: { passengers: true, cargoItems: true },
  });

  let jumlah = 0;
  for (const booking of lewat) {
    await prisma.$transaction(async (tx) => {
      const { count } = await tx.booking.updateMany({
        where: { id: booking.id, status: "PENDING" },
        data: { status: "EXPIRED" },
      });
      if (count === 0) return; // keburu dibayar atau dibatalkan
      await kembalikanKuota(tx, booking);
      jumlah++;
    });
  }
  return jumlah;
};
