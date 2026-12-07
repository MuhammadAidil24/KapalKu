const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new PrismaClient();

async function main() {
  // Buat akun admin
  const hashedPassword = await bcrypt.hash("admin123", 10);
  await prisma.user.upsert({
    where: { email: "admin@kapalku.com" },
    update: {},
    create: {
      name: "Admin KapalKu",
      email: "admin@kapalku.com",
      password: hashedPassword,
      role: "ADMIN",
    },
  });

  // Buat pelabuhan
  const portA = await prisma.port.create({
    data: { name: "Pelabuhan Merak", city: "Banten" },
  });
  const portB = await prisma.port.create({
    data: { name: "Pelabuhan Bakauheni", city: "Lampung" },
  });

  // Buat kapal
  const ship1 = await prisma.ship.create({
    data: { name: "KM Dharma Kencana", capacity: 200 },
  });

  // Buat rute
  const route1 = await prisma.route.create({
    data: { originId: portA.id, destinationId: portB.id, durationMin: 120 },
  });

  // Buat jadwal
  const schedule1 = await prisma.schedule.create({
    data: {
      shipId: ship1.id,
      routeId: route1.id,
      departureTime: new Date("2026-10-05T08:00:00"),
      arrivalTime: new Date("2026-10-05T10:00:00"),
      priceEkonomi: 50000,
      priceVip: 150000,
      quotaEkonomi: 100,
      quotaVip: 20,
      cargoCapacityKg: 5000,
    },
  });

  // Buat user test untuk booking
  const testUser = await prisma.user.upsert({
    where: { email: "test@kapalku.com" },
    update: {},
    create: {
      name: "Budi Santoso",
      email: "test@kapalku.com",
      password: await bcrypt.hash("test123", 10),
      role: "USER",
    },
  });

  // Buat booking test untuk payment testing
  await prisma.booking.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      code: "KPK-20241024-88492",
      userId: testUser.id,
      scheduleId: schedule1.id,
      type: "PENUMPANG", // Fixed: Use correct enum value from schema
      totalPrice: 483500,
      status: "PENDING",
      expiredAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
    },
  });

  console.log("Seeder selesai! Data awal berhasil dibuat.");
}

main()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());
