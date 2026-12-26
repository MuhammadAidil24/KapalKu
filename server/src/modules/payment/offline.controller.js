const service = require("./offline.service");
const { sukses, tangani } = require("../../utils/respon");

const kode = (req) => req.params.code.trim().toUpperCase();

// GET /api/payments/:code/offline  tagihan yang mau dibayar di loket
exports.tagihan = tangani(async (req, res) =>
  sukses(res, await service.tagihan(kode(req))),
);

// POST /api/payments/:code/offline  uang tunai sudah diterima, tiket langsung terbit
exports.bayar = tangani(async (req, res) =>
  sukses(res, await service.bayarTunai(kode(req), req.user.id)),
);

// GET /api/payments/offline/today  uang tunai yang diterima petugas ini hari ini
exports.rekap = tangani(async (req, res) =>
  sukses(res, await service.rekapHariIni(req.user.id)),
);
