const router = require("express").Router();
const controller = require("./booking.controller");
const { authenticate } = require("../../middlewares/auth");

// Semua route booking butuh auth
router.post("/passenger", authenticate, controller.createPassenger);
router.post("/cargo", authenticate, controller.createCargo);
router.get("/me", authenticate, controller.getMyBookings);
router.get("/:code", authenticate, controller.getBookingByCode);
router.get("/:code/cancel", authenticate, controller.cancelBooking);

module.exports = router;
