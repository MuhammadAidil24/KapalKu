const { hanguskanBooking } = require("../modules/booking/booking.service");

// Tiap 1 menit: booking yang lewat batas bayar jadi EXPIRED dan kuotanya kembali
async function jalankan() {
  try {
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
