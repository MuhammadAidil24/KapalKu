const router = require("express").Router();
const c = require("./laporan.controller");
const { authenticate, authorize } = require("../../middlewares/auth");

const admin = [authenticate, authorize("ADMIN")];

router.get("/admin/dashboard", admin, c.dashboard);
router.get("/admin/payments", admin, c.pembayaran);

module.exports = router;
