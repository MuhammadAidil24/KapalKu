const router = require("express").Router();
const c = require("./payment.controller");
const loket = require("./offline.controller");
const { authenticate, authorize } = require("../../middlewares/auth");

const petugas = authorize("PETUGAS"); // bayar tunai hanya boleh dicatat petugas

router.post("/webhook", c.webhook); // tanpa login, dijaga tanda tangan Midtrans

router.use(authenticate); // semua endpoint di bawah ini wajib login

router.get("/offline/today", petugas, loket.rekap);
router.get("/:code/offline", petugas, loket.tagihan);
router.post("/:code/offline", petugas, loket.bayar);

router.get("/:code", c.lihat);
router.post("/:code", c.mulai);

module.exports = router;
