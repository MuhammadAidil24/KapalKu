const service = require("./laporan.service");
const { BookingError } = require("../booking/booking.service");
const { sukses, tangani } = require("../../utils/respon");
const { hariIni, bacaTanggal } = require("../../utils/tanggal");

const pilihan = (nilai, nama, boleh) => {
  if (nilai && !boleh.includes(nilai))
    throw new BookingError(`${nama} harus salah satu dari ${boleh.join(", ")}`);
  return nilai;
};

const bulat = (nilai, nama, baku) => {
  if (nilai === undefined || nilai === "") return baku;
  const n = Number(nilai);
  if (!Number.isInteger(n) || n < 1 || n > 1000000)
    throw new BookingError(`${nama} harus berupa angka bulat positif`);
  return n;
};

// GET /api/admin/dashboard?days=7  (7 atau 30, untuk grafik penjualan)
exports.dashboard = tangani(async (req, res) => {
  const days = pilihan(req.query.days, "days", ["7", "30"]) || "7";
  sukses(res, await service.dashboard(Number(days)));
});

// GET /api/admin/payments?from=&to=&method=&status=&shipId=&q=&page=&limit=
// from & to: YYYY-MM-DD, default hari ini
exports.pembayaran = tangani(async (req, res) => {
  const { from, to, method, status, shipId, q, page, limit } = req.query;
  const sampai = bacaTanggal(to, "to", hariIni());
  const dari = bacaTanggal(from, "from", sampai);
  if (dari > sampai) throw new BookingError("from tidak boleh setelah to");

  sukses(
    res,
    await service.pembayaran({
      dari,
      sampai,
      method: pilihan(method, "method", ["ONLINE", "OFFLINE"]),
      status: pilihan(status, "status", ["LUNAS", "MENUNGGU", "BATAL"]),
      shipId: bulat(shipId, "shipId"),
      q: typeof q === "string" ? q.trim().slice(0, 100) : "",
      page: bulat(page, "page", 1),
      limit: Math.min(100, bulat(limit, "limit", 10)),
    }),
  );
});
