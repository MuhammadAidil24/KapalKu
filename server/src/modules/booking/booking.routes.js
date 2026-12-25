const router = require("express").Router();
const c = require("./booking.controller");
const { authenticate } = require("../../middlewares/auth");

router.get("/seats/:scheduleId", c.denah); // publik: lihat denah sebelum login

router.use(authenticate); // semua endpoint di bawah ini wajib login

router.post("/passenger", c.buatPenumpang);
router.post("/cargo", c.buatBarang);
router.get("/me", c.daftarSaya); // harus di atas /:code
router.get("/:code", c.detail);
router.patch("/:code/cancel", c.batalkan);

module.exports = router;
