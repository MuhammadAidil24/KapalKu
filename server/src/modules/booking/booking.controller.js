const service = require("./booking.service");

// POST /api/bookings/passenger
exports.createPassenger = async (req, res) => {
  try {
    const { scheduleId, seatClass, passengers } = req.body;

    // Validasi input
    if (!scheduleId || !seatClass || !passengers || !Array.isArray(passengers)) {
      return res.status(400).json({
        success: false,
        message: "scheduleId, seatClass, dan passengers wajib diisi",
      });
    }

    if (seatClass !== "Ekonomi" && seatClass !== "VIP") {
      return res.status(400).json({
        success: false,
        message: "seatClass harus 'Ekonomi' atau 'VIP'",
      });
    }

    if (passengers.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Minimal 1 penumpang diperlukan",
      });
    }

    // Validasi setiap passenger
    for (const p of passengers) {
      if (!p.name || !p.idNumber || !p.age) {
        return res.status(400).json({
          success: false,
          message: "Setiap penumpang harus memiliki name, idNumber, dan age",
        });
      }
      if (p.age <= 0) {
        return res.status(400).json({
          success: false,
          message: "Umur harus lebih dari 0",
        });
      }
    }

    const booking = await service.createPassengerBooking(req.user.id, {
      scheduleId,
      seatClass,
      passengers,
    });

    res.status(201).json({
      success: true,
      message: "Booking penumpang berhasil dibuat",
      data: booking,
    });
  } catch (err) {
    console.error(err);
    res.status(400).json({
      success: false,
      message: err.message || "Terjadi kesalahan saat booking",
    });
  }
};

// POST /api/bookings/cargo
exports.createCargo = async (req, res) => {
  try {
    const { scheduleId, cargoItems } = req.body;

    // Validasi input
    if (!scheduleId || !cargoItems || !Array.isArray(cargoItems)) {
      return res.status(400).json({
        success: false,
        message: "scheduleId dan cargoItems wajib diisi",
      });
    }

    if (cargoItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Minimal 1 item barang diperlukan",
      });
    }

    // Validasi setiap cargo item
    for (const item of cargoItems) {
      if (
        !item.description ||
        !item.weightKg ||
        !item.lengthCm ||
        !item.widthCm ||
        !item.heightCm
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Setiap item harus memiliki description, weightKg, lengthCm, widthCm, heightCm",
        });
      }
      if (
        item.weightKg <= 0 ||
        item.lengthCm <= 0 ||
        item.widthCm <= 0 ||
        item.heightCm <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Berat dan dimensi harus lebih dari 0",
        });
      }
    }

    const booking = await service.createCargoBooking(req.user.id, {
      scheduleId,
      cargoItems,
    });

    res.status(201).json({
      success: true,
      message: "Booking barang berhasil dibuat",
      data: booking,
    });
  } catch (err) {
    console.error(err);
    res.status(400).json({
      success: false,
      message: err.message || "Terjadi kesalahan saat booking",
    });
  }
};

// GET /api/bookings/:code/cancel
exports.cancelBooking = async (req, res) => {
  try {
    const { code } = req.params;

    const result = await service.cancelBooking(code, req.user.id);

    res.json({
      success: true,
      message: result.refundAmount > 0
        ? `Pembatalan berhasil. Refund ${result.refundPercentage}% (Rp ${result.refundAmount}) akan diproses`
        : "Pembatalan berhasil",
      data: {
        booking: result.booking,
        refundAmount: result.refundAmount,
        refundPercentage: result.refundPercentage,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(400).json({
      success: false,
      message: err.message || "Terjadi kesalahan saat pembatalan",
    });
  }
};

// GET /api/bookings/me
exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await service.getUserBookings(req.user.id);

    res.json({
      success: true,
      message: "OK",
      data: bookings,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan server",
    });
  }
};

// GET /api/bookings/:code
exports.getBookingByCode = async (req, res) => {
  try {
    const { code } = req.params;

    const booking = await service.getBookingByCode(code, req.user.id);

    res.json({
      success: true,
      message: "OK",
      data: booking,
    });
  } catch (err) {
    console.error(err);
    res.status(400).json({
      success: false,
      message: err.message || "Terjadi kesalahan",
    });
  }
};
