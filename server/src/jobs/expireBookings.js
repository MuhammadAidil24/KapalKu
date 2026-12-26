const prisma = require("../config/prisma");
const { hanguskanBooking } = require("../modules/booking/booking.service");
const { sinkronkan } = require("../modules/payment/payment.service");

// Yang membayar di detik terakhir jangan sampai ikut hangus, jadi tanya Midtrans dulu
async function cekPembayaranTerakhir() {
  const lewat = await prisma.booking.findMany({
    where: {
      status: "PENDING",
      expiredAt: { lt: new Date() },
      payment: { externalRef: { not: null } },
    },
    select: { code: true },
  });
  const hasil = await Promise.allSettled(lewat.map((b) => sinkronkan(b.code)));
  for (const h of hasil)
    if (h.status === "rejected") console.error("[Job]", h.reason.message);
}

// Tiap 1 menit: booking yang lewat batas bayar jadi EXPIRED dan kuotanya kembali
async function jalankan() {
  try {
    await cekPembayaranTerakhir();
    const jumlah = await hanguskanBooking();
    if (jumlah > 0) console.log(`[Job] ${jumlah} booking hangus`);
  } catch (e) {
    console.error("[Job] Gagal menghanguskan booking:", e.message);
  }
}

exports.mulaiJobHangus = () => {
  jalankan();
  setInterval(jalankan, 60 * 1000);
};
