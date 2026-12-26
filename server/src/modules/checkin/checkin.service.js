const prisma = require("../../config/prisma");
const { terbitkanTiket } = require("./tiket");
const { BookingError, detailBooking } = require("../booking/booking.service");

// E-ticket milik user, hanya untuk pesanan yang sudah lunas
exports.tiketSaya = async (code, userId) => {
  const booking = await detailBooking(code, userId);
  if (!["PAID", "CHECKED_IN"].includes(booking.status))
    throw new BookingError(
      "E-ticket baru terbit setelah pesanan lunas dan masih aktif",
      409,
    );
  const { token, usedAt } = await terbitkanTiket(prisma, booking);
  return { ...booking, ticket: { token, usedAt } };
};

// Data yang perlu dilihat petugas saja, tanpa email atau data pembayaran
const untukPetugas = {
  id: true,
  code: true,
  type: true,
  status: true,
  passengers: true,
  cargoItems: true,
  ticket: { select: { usedAt: true } },
  schedule: {
    include: {
      ship: true,
      route: { include: { origin: true, destination: true } },
    },
  },
};

// token = hasil scan QR, code = kode booking yang diketik petugas.
// Sengaja dipisah: QR yang isinya kode booking tidak akan diterima
async function cari({ token, code }) {
  const booking = await prisma.booking.findFirst({
    where: token ? { ticket: { token } } : { code },
    select: untukPetugas,
  });
  if (!booking)
    throw new BookingError(
      token ? "QR ini bukan tiket KapalKu" : "Kode booking tidak ditemukan",
      404,
    );
  return booking;
}

const jamWib = (tanggal) =>
  tanggal.toLocaleString("id-ID", {
    timeZone: "Asia/Jakarta",
    dateStyle: "medium",
    timeStyle: "short",
  });

// Alasan ditolak, atau null kalau boleh naik
function alasanDitolak({ status, ticket, schedule }) {
  if (status === "CHECKED_IN")
    return ticket?.usedAt
      ? `Tiket sudah dipakai pada ${jamWib(ticket.usedAt)} WIB`
      : "Tiket sudah dipakai";
  if (status === "PENDING") return "Pesanan ini belum dibayar";
  if (status !== "PAID") return "Pesanan ini sudah dibatalkan atau hangus";
  if (schedule.status === "CANCELLED") return "Kapal ini batal berangkat";
  // Memakai jadwal terbaru, jadi kapal yang ditunda tidak membuat tiket ditolak
  if (schedule.status === "DEPARTED" || schedule.arrivalAt < new Date())
    return "Kapal ini sudah berangkat, tiket tidak berlaku lagi";
  return null;
}

exports.periksa = async (kunci) => {
  const booking = await cari(kunci);
  return { ...booking, ditolak: alasanDitolak(booking) };
};

exports.checkIn = async (kunci) => {
  const booking = await cari(kunci);
  const ditolak = alasanDitolak(booking);
  if (ditolak) throw new BookingError(ditolak, 409);

  await prisma.$transaction(async (tx) => {
    // Syarat PAID dicek sekaligus saat mengubah, jadi satu tiket yang discan
    // dua petugas bersamaan hanya berhasil sekali
    const { count } = await tx.booking.updateMany({
      where: { id: booking.id, status: "PAID" },
      data: { status: "CHECKED_IN" },
    });
    if (count === 0) throw new BookingError("Tiket baru saja dipakai", 409);
    await terbitkanTiket(tx, booking);
    await tx.ticket.update({
      where: { bookingId: booking.id },
      data: { usedAt: new Date() },
    });
  });
  return exports.periksa({ code: booking.code });
};
