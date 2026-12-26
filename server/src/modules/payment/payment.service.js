const prisma = require("../../config/prisma");
const midtrans = require("./midtrans");
const { BookingError, detailBooking } = require("../booking/booking.service");
const { terbitkanTiket } = require("../checkin/tiket");

// Nomor pesanan di Midtrans = kode booking. Satu booking hanya punya satu transaksi,
// jadi tidak mungkin terbayar dua kali. Token popup disimpan di Payment.externalRef

// Format waktu yang diminta Midtrans: 2027-01-10 08:00:00 +0700
const waktuMidtrans = (tanggal) =>
  `${tanggal.toLocaleString("sv-SE", { timeZone: "Asia/Jakarta" })} +0700`;

const tokenTersimpan = async (bookingId) =>
  (await prisma.payment.findUnique({ where: { bookingId } }))?.externalRef;

async function ambilToken(booking) {
  const lama = booking.payment?.externalRef;
  if (lama) return lama;

  const sisaMenit = Math.floor((booking.expiredAt - Date.now()) / 60000);
  if (sisaMenit < 1)
    throw new BookingError("Waktu pembayaran sudah habis", 409);

  const user = await prisma.user.findUnique({ where: { id: booking.userId } });
  let token;
  try {
    token = await midtrans.buatTransaksi({
      transaction_details: {
        order_id: booking.code,
        gross_amount: booking.totalPrice,
      },
      customer_details: { first_name: user.name, email: user.email },
      // Pembayaran ditutup Midtrans sebelum booking hangus
      expiry: {
        start_time: waktuMidtrans(new Date()),
        unit: "minutes",
        duration: sisaMenit,
      },
    });
  } catch (e) {
    // Tombol ditekan dua kali: permintaan satunya mungkin sudah berhasil
    const kembar = await tokenTersimpan(booking.id);
    if (kembar) return kembar;
    console.error(e.message);
    throw new BookingError(
      "Pembayaran belum bisa dibuat. Coba lagi sebentar lagi",
      502,
    );
  }
  const data = { method: "ONLINE", provider: "MIDTRANS", externalRef: token };
  await prisma.payment.upsert({
    where: { bookingId: booking.id },
    create: { ...data, bookingId: booking.id, amount: booking.totalPrice },
    update: data,
  });
  return token;
}

exports.mulaiBayar = async (code, userId) => {
  const booking = await detailBooking(code, userId);
  if (booking.status !== "PENDING")
    throw new BookingError("Pesanan ini tidak sedang menunggu pembayaran", 409);
  return { token: await ambilToken(booking), ...midtrans.infoPopup() };
};

async function catatLunas(booking) {
  await prisma.$transaction(async (tx) => {
    // Notifikasi bisa datang berkali-kali, yang dihitung hanya yang pertama
    const { count } = await tx.payment.updateMany({
      where: { bookingId: booking.id, status: { not: "SUCCESS" } },
      data: { status: "SUCCESS", paidAt: new Date() },
    });
    if (count === 0) return;

    const lunas = await tx.booking.updateMany({
      where: { id: booking.id, status: "PENDING" },
      data: { status: "PAID" },
    });
    if (lunas.count === 1) return terbitkanTiket(tx, booking);
    // Terlanjur batal atau hangus: kursinya sudah dilepas, jadi uangnya dikembalikan
    if (lunas.count === 0)
      await tx.refund.create({
        data: {
          bookingId: booking.id,
          amount: booking.totalPrice,
          reason: "Pembayaran masuk setelah pesanan batal atau hangus",
        },
      });
  });
}

// Menanyakan status langsung ke Midtrans, lalu mencatatnya di database.
// Dipakai halaman pembayaran, webhook, dan job, jadi di localhost pun status tetap berubah
exports.sinkronkan = async (code) => {
  const booking = await prisma.booking.findUnique({
    where: { code },
    include: { payment: true, schedule: true },
  });
  if (!booking?.payment?.externalRef || booking.payment.status === "SUCCESS")
    return;

  const s = await midtrans.cekStatus(code);
  if (!s) return;

  const lunas =
    s.transaction_status === "settlement" ||
    (s.transaction_status === "capture" && s.fraud_status === "accept");
  if (lunas) {
    if (Number(s.gross_amount) !== booking.totalPrice)
      throw new Error(
        `Nominal ${code} di Midtrans tidak sama: ${s.gross_amount}`,
      );
    return catatLunas(booking);
  }

  const gagal = ["deny", "cancel", "expire", "failure"].includes(
    s.transaction_status,
  );
  // Syarat "not SUCCESS": pembayaran yang baru saja lunas tidak boleh tertimpa
  await prisma.payment.updateMany({
    where: { bookingId: booking.id, status: { not: "SUCCESS" } },
    data: { status: gagal ? "FAILED" : "PENDING" },
  });
};

exports.lihat = async (code, userId) => {
  await detailBooking(code, userId); // memastikan pesanan ini miliknya
  try {
    await exports.sinkronkan(code);
  } catch (e) {
    console.error(e.message); // Midtrans bermasalah: tampilkan status terakhir saja
  }
  return {
    ...(await detailBooking(code, userId)),
    sandbox: midtrans.sandbox(),
  };
};
