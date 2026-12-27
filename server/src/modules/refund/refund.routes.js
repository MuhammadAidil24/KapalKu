const router = require("express").Router();
const c = require("./refund.controller");
const { authenticate, authorize } = require("../../middlewares/auth");

const admin = [authenticate, authorize("ADMIN")];

router.get("/admin/refunds", admin, c.daftar);
router.patch("/admin/refunds/:id", admin, c.putuskan);

module.exports = router;
