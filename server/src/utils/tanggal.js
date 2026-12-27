const { BookingError } = require("../modules/booking/booking.service");

// Semua tanggal berbentuk YYYY-MM-DD dan dihitung di zona waktu WIB
const kunci = (waktu) =>
  waktu.toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });

const hariIni = () => kunci(new Date());

function tambahHari(tanggal, jumlah) {
  const t = new Date(`${tanggal}T00:00:00Z`);
  t.setUTCDate(t.getUTCDate() + jumlah);
  return t.toISOString().slice(0, 10);
}

// Filter Prisma dari awal hari "dari" sampai akhir hari "sampai"
const rentang = (dari, sampai = dari) => ({
  gte: new Date(`${dari}T00:00:00+07:00`),
  lt: new Date(`${tambahHari(sampai, 1)}T00:00:00+07:00`),
});

// Tanggal dari query string. 2027-02-30 ikut ditolak
function bacaTanggal(nilai, nama, baku) {
  if (nilai === undefined || nilai === "") return baku;
  const t = new Date(`${nilai}T00:00:00Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(nilai) ||
    isNaN(t) ||
    t.toISOString().slice(0, 10) !== nilai
  )
    throw new BookingError(`${nama} harus berformat YYYY-MM-DD`);
  return nilai;
}

module.exports = { kunci, hariIni, tambahHari, rentang, bacaTanggal };
