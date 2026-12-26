const router = require("express").Router();
const c = require("./checkin.controller");
const { authenticate, authorize } = require("../../middlewares/auth");

const petugas = [authenticate, authorize("PETUGAS", "ADMIN")];

router.get("/tickets/:code", authenticate, c.tiketSaya);
router.post("/checkin/periksa", petugas, c.periksa);
router.post("/checkin", petugas, c.checkIn);

module.exports = router;
