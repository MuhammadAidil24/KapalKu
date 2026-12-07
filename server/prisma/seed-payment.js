// Seed file untuk testing Payment module
// Run: npx prisma db seed

const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new PrismaClient();

async function main() {
  // Buat dummy booking untuk testing payment
  const user = await prisma.user.findFirst({ where: { email: "admin@kapalku.com" } });
  
  if (!user) {
    console.log("User admin belum ada, jalankan seed utama dulu");
    return;
  }

  // Cek apakah sudah ada booking
  const existingBooking = await prisma.booking.findFirst();
  if (existingBooking) {
    console.log("Booking sudah ada, skip seed payment");
    return;
  }

  // Buat dummy port, route, ship, schedule, booking
  const port1 = await prisma.port.create({
    data: { name: "Pelabuhan Bakauheni", city: "Lampung" }
  });

  const port2 = await prisma.port.create({
    data: { name: "Pelabuhan Merak", city: "Banten" }
  });

  const ship = await prisma.ship.create({
    data: { name: "KM Legundi", capacity: 500 }
  });

  const route = await prisma.route.create({
    data: {
      originId: port1.id,
      destinationId: port2.id,
      durationMin: 120
    }
  });

  const schedule = await prisma.schedule.create({
    data: {
      shipId: ship.id,
      routeId: route.id,
      departureTime: new Date("2026-10-25T08:00:00"),
      arrivalTime: new Date("2026-10-25T10:00:00"),
      priceEkonomi: 50000,
      priceVip: 100000,
      quotaEkonomi: 300,
      quotaVip: 50
    }
  });

  const booking1 = await prisma.booking.create({
    data: {
      code: "BOOK001",
      userId: user.id,
      scheduleId: schedule.id,
      type: "PENUMPANG",
      seatClass: "EKONOMI",
      totalPrice: 50000,
      status: "PENDING",
      expiredAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 jam dari sekarang
    }
  });

  const booking2 = await prisma.booking.create({
    data: {
      code: "BOOK002",
      userId: user.id,
      scheduleId: schedule.id,
      type: "PENUMPANG",
      seatClass: "VIP",
      totalPrice: 100000,
      status: "PENDING",
      expiredAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    }
  });

  console.log("✅ Seed payment testing data berhasil!");
  console.log("Booking 1:", booking1.code, "- Rp", booking1.totalPrice);
  console.log("Booking 2:", booking2.code, "- Rp", booking2.totalPrice);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
