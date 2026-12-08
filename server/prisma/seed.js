const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new PrismaClient();

async function main() {
  const pw = (p) => bcrypt.hash(p, 10);
  const akun = [
    ["Admin KapalKu", "admin@kapalku.com", "admin123", "ADMIN"],
    ["Petugas KapalKu", "petugas@kapalku.com", "petugas123", "PETUGAS"],
  ];
  for (const [name, email, password, role] of akun) {
    await prisma.user.upsert({
      where: { email },
      update: {},
      create: { name, email, password: await pw(password), role },
    });
  }

  const merak = await prisma.port.upsert({
    where: { code: "MRK" },
    update: {},
    create: { code: "MRK", name: "Pelabuhan Merak", city: "Banten" },
  });
  const bakau = await prisma.port.upsert({
    where: { code: "BKH" },
    update: {},
    create: { code: "BKH", name: "Pelabuhan Bakauheni", city: "Lampung" },
  });

  const ship = await prisma.ship.create({
    data: {
      name: "KM Dharma Kencana",
      seatCapacity: 200,
      cargoCapacityKg: 5000,
    },
  });
  const route = await prisma.route.create({
    data: {
      originPortId: merak.id,
      destPortId: bakau.id,
      durationMinutes: 120,
      basePrice: 50000,
    },
  });

  const base = new Date("2027-01-10T08:00:00+07:00");
  for (let i = 0; i < 5; i++) {
    const dep = new Date(base.getTime() + i * 24 * 3600 * 1000);
    await prisma.schedule.create({
      data: {
        shipId: ship.id,
        routeId: route.id,
        departureAt: dep,
        arrivalAt: new Date(dep.getTime() + 120 * 60 * 1000),
        availableSeats: 200,
        availableCargoKg: 5000,
      },
    });
  }
  console.log("Seeder selesai!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
