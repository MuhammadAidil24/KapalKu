const service = require("./refund.service");
const { BookingError } = require("../booking/booking.service");
const { sukses, tangani } = require("../../utils/respon");

// GET /api/admin/refunds  semua permintaan refund, terbaru di atas
exports.daftar = tangani(async (req, res) =>
  sukses(res, await service.daftar()),
);

// PATCH /api/admin/refunds/:id  { status: APPROVED | REJECTED }
exports.putuskan = tangani(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647)
    throw new BookingError("Refund tidak ditemukan", 404);

  const status = req.body?.status;
  if (!["APPROVED", "REJECTED"].includes(status))
    throw new BookingError("status harus APPROVED atau REJECTED");

  sukses(res, await service.putuskan(id, status));
});
