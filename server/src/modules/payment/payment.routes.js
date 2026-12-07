const router = require("express").Router();
const controller = require("./payment.controller");
const { authenticate, authorize } = require("../../middlewares/auth");

// Temporarily disable auth for testing Midtrans integration
router.post("/create", controller.createPayment);
// router.post("/create", authenticate, controller.createPayment);  // TODO: Enable after login implemented

router.post("/webhook", controller.handleWebhook); // No auth - Midtrans yang akses
router.post("/manual", authenticate, authorize("ADMIN"), controller.manualPayment);
router.get("/:bookingId", authenticate, controller.getPaymentStatus);

module.exports = router;
