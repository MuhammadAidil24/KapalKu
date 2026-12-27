const service = require("./chatbot.service");
const { BookingError } = require("../booking/booking.service");
const { sukses, tangani } = require("../../utils/respon");

const MAKS_PESAN = 300;
const MAKS_RIWAYAT = 6;

// Maksimal 10 pertanyaan per menit dari satu alamat, supaya kuota AI tidak dihabiskan
// satu orang. Disimpan di memori, jadi kembali nol setiap server dinyalakan ulang
const BATAS_PER_MENIT = 10;
const catatan = new Map();
setInterval(() => catatan.clear(), 60 * 1000).unref();

exports.batasi = (req, res, next) => {
  const jumlah = (catatan.get(req.ip) || 0) + 1;
  catatan.set(req.ip, jumlah);
  if (jumlah > BATAS_PER_MENIT)
    return res.status(429).json({
      success: false,
      message: "Pertanyaannya terlalu cepat, coba lagi sekitar satu menit lagi",
    });
  next();
};

// POST /api/chatbot  { pesan, riwayat: [{ dari: "USER" | "BOT", teks }] }
exports.tanya = tangani(async (req, res) => {
  const { pesan, riwayat = [] } = req.body || {};
  if (typeof pesan !== "string" || !pesan.trim())
    throw new BookingError("pesan wajib diisi");
  if (pesan.length > MAKS_PESAN)
    throw new BookingError(`pesan maksimal ${MAKS_PESAN} karakter`);
  if (!Array.isArray(riwayat)) throw new BookingError("riwayat harus array");

  const bersih = riwayat
    .slice(-MAKS_RIWAYAT)
    .filter(
      (r) => ["USER", "BOT"].includes(r?.dari) && typeof r.teks === "string",
    )
    .map((r) => ({ dari: r.dari, teks: r.teks.slice(0, 500) }));

  sukses(res, await service.jawab(pesan.trim(), bersih));
});
