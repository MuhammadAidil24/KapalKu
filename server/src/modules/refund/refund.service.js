const prisma = require("../../config/prisma");
const { BookingError } = require("../booking/booking.service");

// Data yang dibutuhkan admin untuk menilai refund. Token pembayaran tidak ikut dikirim
const sertakan = {
  booking: {
    select: {
      code: true,
      type: true,
      status: true,
      totalPrice: true,
      user: { select: { name: true, email: true, phone: true } },
      payment: { select: { method: true, provider: true, paidAt: true } },
      passengers: { select: { name: true, seatNumber: true } },
      cargoItems: { select: { description: true, weightKg: true } },
      schedule: {
        select: {
          departureAt: true,
          status: true,
          ship: { select: { name: true } },
          route: {
            select: {
              origin: { select: { city: true } },
              destination: { select: { city: true } },
            },
          },
        },
      },
    },
  },
};

exports.daftar = () =>
  prisma.refund.findMany({ orderBy: { id: "desc" }, include: sertakan });

const SEBUTAN = { APPROVED: "disetujui", REJECTED: "ditolak" };

exports.putuskan = async (id, status) => {
  // Syarat REQUESTED dicek sekaligus saat mengubah, jadi tombol yang ditekan dua kali
  // atau dua admin bersamaan tidak bisa menimpa keputusan pertama
  const { count } = await prisma.refund.updateMany({
    where: { id, status: "REQUESTED" },
    data: { status },
  });

  const refund = await prisma.refund.findUnique({
    where: { id },
    include: sertakan,
  });
  if (!refund) throw new BookingError("Refund tidak ditemukan", 404);
  if (count === 0)
    throw new BookingError(
      `Refund ${refund.booking.code} sudah ${SEBUTAN[refund.status]} sebelumnya`,
      409,
    );
  return refund;
};
