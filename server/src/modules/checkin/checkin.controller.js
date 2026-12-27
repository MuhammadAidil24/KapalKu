const service = require("./checkin.service");
const { BookingError } = require("../booking/booking.service");
const { sukses, tangani } = require("../../utils/respon");

// Body: { token } dari scan QR, atau { code } dari kode booking yang diketik
function kunci(body) {
  const rapi = (t) => (typeof t === "string" ? t.trim().slice(0, 191) : "");
  const token = rapi(body?.token);
  const code = rapi(body?.code).toUpperCase();
  if (!token && !code)
    throw new BookingError("Scan QR atau isi kode booking dulu");
  return token ? { token } : { code };
}

// GET /api/tickets/:code
exports.tiketSaya = tangani(async (req, res) =>
  sukses(res, await service.tiketSaya(req.params.code, req.user.id)),
);

// POST /api/checkin/periksa  melihat isi tiket, belum memakainya
exports.periksa = tangani(async (req, res) =>
  sukses(res, await service.periksa(kunci(req.body))),
);

// POST /api/checkin  memakai tiket, hanya bisa sekali
exports.checkIn = tangani(async (req, res) =>
  sukses(res, await service.checkIn(kunci(req.body))),
);
