const router = require("express").Router();
const c = require("./payment.controller");
const { authenticate } = require("../../middlewares/auth");

router.post("/webhook", c.webhook); // tanpa login, dijaga tanda tangan Midtrans

router.use(authenticate); // semua endpoint di bawah ini wajib login

router.get("/:code", c.lihat);
router.post("/:code", c.mulai);

module.exports = router;
