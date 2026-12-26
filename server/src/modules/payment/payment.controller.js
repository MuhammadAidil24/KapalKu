const service = require("./payment.service");
const midtrans = require("./midtrans");
const { sukses, tangani } = require("../../utils/respon");

// GET /api/payments/:code  status terbaru, sekaligus mengecek ke Midtrans
exports.lihat = tangani(async (req, res) =>
  sukses(res, await service.lihat(req.params.code, req.user.id)),
);

// POST /api/payments/:code  token untuk membuka popup Midtrans
exports.mulai = tangani(async (req, res) =>
  sukses(res, await service.mulaiBayar(req.params.code, req.user.id), 201),
);

// POST /api/payments/webhook  dipanggil Midtrans, bukan browser.
// Isinya hanya dipakai sebagai pemberitahuan, statusnya tetap ditanyakan ke Midtrans
exports.webhook = tangani(async (req, res) => {
  if (!midtrans.tandaTanganSah(req.body))
    return res
      .status(403)
      .json({ success: false, message: "Tanda tangan tidak sah" });
  await service.sinkronkan(req.body.order_id);
  sukses(res, null);
});
