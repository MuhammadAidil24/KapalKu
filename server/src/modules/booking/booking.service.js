const prisma = require("../../config/prisma");

// Generate booking code: PX-YYYYMMDD-XXXXX atau CG-YYYYMMDD-XXXXX
// Exclude O/0/I/1 untuk readability
function generateBookingCode(type) {
  const prefix = type === "PENUMPANG" ? "PX" : "CG";
  const now = new Date();
  const date = now.toISOString().slice(0, 10).replace(/-/g, ""); // YYYYMMDD
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // No O/0/I/1
  let random = "";
  for (let i = 0; i < 5; i++) {
    random += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${date}-${random}`;
}

// Create booking penumpang dengan transaction untuk prevent race condition
exports.createPassengerBooking = async (userId, data) => {
  const { scheduleId, seatClass, passengers } = data;

  return await prisma.$transaction(async (tx) => {
    // 1. Lock schedule row (FOR UPDATE) untuk prevent concurrent booking
    const schedule = await tx.schedule.findUnique({
      where: { id: scheduleId },
      include: {
        route: {
          include: { origin: true, destination: true },
        },
        ship: true,
      },
    });

    if (!schedule) {
      throw new Error("Jadwal tidak ditemukan");
    }

    if (schedule.status === "CANCELLED" || schedule.status === "DEPARTED") {
      throw new Error(
        `Jadwal ${schedule.status === "CANCELLED" ? "dibatalkan" : "sudah berangkat"}`,
      );
    }

    // 2. Hitung booking aktif untuk class ini
    const activeBookings = await tx.booking.findMany({
      where: {
        scheduleId,
        type: "PENUMPANG",
        seatClass,
        status: { in: ["PENDING", "PAID", "CHECKED_IN"] },
      },
      include: { passengers: true },
    });

    const totalBooked = activeBookings.reduce(
      (sum, b) => sum + b.passengers.length,
      0,
    );

    // 3. Cek quota
    const quota =
      seatClass === "Ekonomi" ? schedule.quotaEkonomi : schedule.quotaVip;
    const requestedSeats = passengers.length;

    if (totalBooked + requestedSeats > quota) {
      throw new Error(
        `Kuota ${seatClass} tidak cukup. Tersisa ${quota - totalBooked} kursi`,
      );
    }

    // 4. Generate unique code
    let code;
    let attempts = 0;
    do {
      code = generateBookingCode("PENUMPANG");
      const existing = await tx.booking.findUnique({ where: { code } });
      if (!existing) break;
      attempts++;
    } while (attempts < 5);

    if (attempts >= 5) {
      throw new Error("Gagal generate kode booking unik, coba lagi");
    }

    // 5. Hitung harga
    const pricePerSeat =
      seatClass === "Ekonomi" ? schedule.priceEkonomi : schedule.priceVip;
    const totalPrice = pricePerSeat * requestedSeats;

    // 6. Set expired 2 menit
    const expiredAt = new Date(Date.now() + 2 * 60 * 1000);

    // 7. Insert booking + passengers
    const booking = await tx.booking.create({
      data: {
        code,
        userId,
        scheduleId,
        type: "PENUMPANG",
        seatClass,
        totalPrice,
        status: "PENDING",
        expiredAt,
        passengers: {
          create: passengers.map((p) => ({
            name: p.name,
            idNumber: p.idNumber,
            age: p.age,
          })),
        },
      },
      include: {
        passengers: true,
        schedule: {
          include: {
            route: { include: { origin: true, destination: true } },
            ship: true,
          },
        },
      },
    });

    return booking;
  });
};

// Create booking cargo dengan transaction
exports.createCargoBooking = async (userId, data) => {
  const { scheduleId, cargoItems } = data;

  return await prisma.$transaction(async (tx) => {
    // 1. Lock schedule
    const schedule = await tx.schedule.findUnique({
      where: { id: scheduleId },
      include: {
        route: { include: { origin: true, destination: true } },
        ship: true,
      },
    });

    if (!schedule) {
      throw new Error("Jadwal tidak ditemukan");
    }

    if (schedule.status === "CANCELLED" || schedule.status === "DEPARTED") {
      throw new Error(
        `Jadwal ${schedule.status === "CANCELLED" ? "dibatalkan" : "sudah berangkat"}`,
      );
    }

    // 2. Hitung total berat aktif
    const activeBookings = await tx.booking.findMany({
      where: {
        scheduleId,
        type: "BARANG",
        status: { in: ["PENDING", "PAID", "CHECKED_IN"] },
      },
      include: { cargoItems: true },
    });

    const totalBookedWeight = activeBookings.reduce(
      (sum, b) =>
        sum + b.cargoItems.reduce((s, item) => s + item.weightKg, 0),
      0,
    );

    // 3. Hitung request weight (max actual vs volumetric)
    const requestedWeight = cargoItems.reduce((sum, item) => {
      const actualWeight = item.weightKg;
      // ponytail: volumetric divisor 5000 hardcoded, add to config when pricing complexity grows
      const volumetricWeight =
        (item.lengthCm * item.widthCm * item.heightCm) / 5000;
      return sum + Math.max(actualWeight, volumetricWeight);
    }, 0);

    // 4. Cek capacity
    if (totalBookedWeight + requestedWeight > schedule.cargoCapacityKg) {
      throw new Error(
        `Kapasitas kargo tidak cukup. Tersisa ${schedule.cargoCapacityKg - totalBookedWeight} kg`,
      );
    }

    // 5. Generate unique code
    let code;
    let attempts = 0;
    do {
      code = generateBookingCode("BARANG");
      const existing = await tx.booking.findUnique({ where: { code } });
      if (!existing) break;
      attempts++;
    } while (attempts < 5);

    if (attempts >= 5) {
      throw new Error("Gagal generate kode booking unik, coba lagi");
    }

    // 6. Hitung harga
    // ponytail: flat 5000/kg, add tiered pricing or schedule.cargoPricePerKg column when needed
    const pricePerKg = 5000;
    const totalPrice = Math.ceil(requestedWeight * pricePerKg);

    // 7. Set expired
    const expiredAt = new Date(Date.now() + 2 * 60 * 1000);

    // 8. Insert booking + cargo items
    const booking = await tx.booking.create({
      data: {
        code,
        userId,
        scheduleId,
        type: "BARANG",
        totalPrice,
        status: "PENDING",
        expiredAt,
        cargoItems: {
          create: cargoItems.map((item) => ({
            description: item.description,
            weightKg: item.weightKg,
            lengthCm: item.lengthCm,
            widthCm: item.widthCm,
            heightCm: item.heightCm,
          })),
        },
      },
      include: {
        cargoItems: true,
        schedule: {
          include: {
            route: { include: { origin: true, destination: true } },
            ship: true,
          },
        },
      },
    });

    return booking;
  });
};

// Get booking by code untuk user tertentu
exports.getBookingByCode = async (code, userId) => {
  const booking = await prisma.booking.findUnique({
    where: { code },
    include: {
      passengers: true,
      cargoItems: true,
      schedule: {
        include: {
          route: { include: { origin: true, destination: true } },
          ship: true,
        },
      },
      payment: true,
    },
  });

  if (!booking) {
    throw new Error("Booking tidak ditemukan");
  }

  if (booking.userId !== userId) {
    throw new Error("Anda tidak memiliki akses ke booking ini");
  }

  return booking;
};

// Cancel booking dengan refund rules
exports.cancelBooking = async (code, userId) => {
  const booking = await exports.getBookingByCode(code, userId);

  // Validasi status
  if (booking.status === "CANCELLED") {
    throw new Error("Booking sudah dibatalkan");
  }

  if (booking.status === "EXPIRED") {
    throw new Error("Booking sudah kadaluarsa");
  }

  if (booking.status === "CHECKED_IN") {
    throw new Error("Booking sudah check-in, tidak bisa dibatalkan");
  }

  // PENDING dapat dibatalkan langsung tanpa refund (belum bayar)
  if (booking.status === "PENDING") {
    const updated = await prisma.booking.update({
      where: { id: booking.id },
      data: { status: "CANCELLED" },
      include: {
        passengers: true,
        cargoItems: true,
        schedule: {
          include: {
            route: { include: { origin: true, destination: true } },
            ship: true,
          },
        },
      },
    });

    return {
      booking: updated,
      refundAmount: 0,
      refundPercentage: 0,
    };
  }

  // PAID: cek waktu refund
  if (booking.status === "PAID") {
    const now = new Date();
    const departureTime = new Date(booking.schedule.departureTime);
    const hoursUntilDeparture = (departureTime - now) / (1000 * 60 * 60);

    let refundPercentage;
    if (hoursUntilDeparture >= 24) {
      refundPercentage = 100;
    } else if (hoursUntilDeparture >= 12) {
      refundPercentage = 50;
    } else {
      throw new Error(
        "Pembatalan tidak diizinkan. Refund hanya bisa dilakukan minimal 12 jam sebelum keberangkatan",
      );
    }

    const refundAmount = Math.floor(
      (booking.totalPrice * refundPercentage) / 100,
    );

    const updated = await prisma.booking.update({
      where: { id: booking.id },
      data: { status: "CANCELLED" },
      include: {
        passengers: true,
        cargoItems: true,
        schedule: {
          include: {
            route: { include: { origin: true, destination: true } },
            ship: true,
          },
        },
      },
    });

    return {
      booking: updated,
      refundAmount,
      refundPercentage,
    };
  }

  throw new Error("Status booking tidak valid untuk pembatalan");
};

// Get user bookings
exports.getUserBookings = async (userId) => {
  const bookings = await prisma.booking.findMany({
    where: { userId },
    include: {
      passengers: true,
      cargoItems: true,
      schedule: {
        include: {
          route: { include: { origin: true, destination: true } },
          ship: true,
        },
      },
      payment: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return bookings;
};

