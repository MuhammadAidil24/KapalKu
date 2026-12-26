const prisma = require("../../config/prisma");
const midtrans = require("./midtrans");
const { sinkronkan } = require("./payment.service");
const { BookingError } = require("../booking/booking.service");
const { terbitkanTiket } = require("../checkin/tiket");

// Yang perlu dilihat petugas loket. Token pembayaran online tidak ikut dikirim
const untukLoket = {
  id: true,
  code: true,
  userId: true,
  type: true,
  status: true,
  totalPrice: true,
  expiredAt: true,
  user: { select: { name: true, phone: true } },
  passengers: true,
  cargoItems: true,
  payment: { select: { method: true, status: true, paidAt: true } },
  schedule: {
    include: {
      ship: true,
      route: { include: { origin: true, destination: true } },
    },
  },
};

// Alasan tidak bisa dibayar, atau null kalau masih bisa
function alasanDitolak({ status, expiredAt, schedule }) {
  if (["PAID", "CHECKED_IN"].includes(status)) return "Pesanan ini sudah lunas";
  if (status === "CANCELLED") return "Pesanan ini sudah dibatalkan";
  if (status === "EXPIRED" || expiredAt <= new Date())
    return "Waktu bayar pesanan ini sudah habis, buat pesanan baru";
  if (schedule.status === "CANCELLED") return "Kapal ini batal berangkat";
  if (schedule.status === "DEPARTED" || schedule.departureAt <= new Date())
    return "Kapal ini sudah berangkat";
  return null;
}

exports.tagihan = async (code) => {
  const booking = await prisma.booking.findUnique({
    where: { code },
    select: untukLoket,
  });
  if (!booking) throw new BookingError("Kode booking tidak ditemukan", 404);
  return { ...booking, ditolak: alasanDitolak(booking) };
};

// Pembeli mungkin sudah membuka pembayaran online. Ditutup dulu di Midtrans,
// supaya pesanan yang dibayar tunai tidak terbayar dua kali
async function tutupPembayaranOnline(bookingId, code) {
  const payment = await prisma.payment.findUnique({ where: { bookingId } });
  if (!payment?.externalRef) return;
  try {
    await sinkronkan(code); // siapa tahu sudah lunas online
    const { status } = await prisma.payment.findUnique({
      where: { bookingId },
    });
    if (status !== "SUCCESS")
      await midtrans.tutupTransaksi(code, payment.externalRef);
  } catch (e) {
    console.error(e.message);
    throw new BookingError(
      "Pembayaran online pesanan ini belum bisa ditutup. Jangan terima uangnya dulu, coba lagi sebentar lagi",
      502,
    );
  }
}

exports.bayarTunai = async (code, petugasId) => {
  const pastikanBisa = async () => {
    const booking = await exports.tagihan(code);
    if (booking.ditolak) throw new BookingError(booking.ditolak, 409);
    return booking;
  };
  const { id } = await pastikanBisa();
  await tutupPembayaranOnline(id, code);
  const booking = await pastikanBisa(); // statusnya bisa berubah setelah tanya Midtrans

  await prisma.$transaction(async (tx) => {
    // Syarat PENDING dicek sekaligus saat mengubah, jadi tombol yang ditekan dua kali
    // atau job hangus yang jalan bersamaan tidak bisa membuat pesanan lunas dua kali
    const { count } = await tx.booking.updateMany({
      where: { id, status: "PENDING", expiredAt: { gt: new Date() } },
      data: { status: "PAID" },
    });
    if (count === 0)
      throw new BookingError("Status pesanan baru saja berubah, cek lagi", 409);

    const data = {
      method: "OFFLINE",
      provider: "TUNAI",
      externalRef: null,
      amount: booking.totalPrice,
      status: "SUCCESS",
      paidAt: new Date(),
      verifiedBy: petugasId,
    };
    await tx.payment.upsert({
      where: { bookingId: id },
      create: { ...data, bookingId: id },
      update: data,
    });
    await terbitkanTiket(tx, booking);
  });
  return exports.tagihan(code);
};

// Uang tunai yang diterima satu petugas hari ini (WIB), untuk dicocokkan dengan isi laci
exports.rekapHariIni = async (petugasId) => {
  const tanggal = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Jakarta",
  });
  const transaksi = await prisma.payment.findMany({
    where: {
      method: "OFFLINE",
      status: "SUCCESS",
      verifiedBy: petugasId,
      paidAt: { gte: new Date(`${tanggal}T00:00:00+07:00`) },
    },
    orderBy: { paidAt: "desc" },
    select: {
      id: true,
      amount: true,
      paidAt: true,
      booking: {
        select: {
          code: true,
          type: true,
          schedule: { select: { ship: { select: { name: true } } } },
        },
      },
    },
  });
  return {
    total: transaksi.reduce((jumlah, t) => jumlah + t.amount, 0),
    transaksi,
  };
};
