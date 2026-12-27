const router = require("express").Router();
const controller = require("./payment.controller");
const { authenticate, authorize } = require("../../middlewares/auth");

router.post("/webhook", controller.handleWebhook); // No auth - Midtrans yang akses
router.post("/create", authenticate, controller.createPayment);
router.post("/manual", authenticate, authorize("PETUGAS"), controller.manualPayment);
router.get("/:bookingId", authenticate, controller.getPaymentStatus);

module.exports = router;
