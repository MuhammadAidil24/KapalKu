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

  const pelabuhan = (code, name, city) =>
    prisma.port.upsert({
      where: { code },
      update: {},
      create: { code, name, city },
    });
  const asal = await pelabuhan("PKU", "Pelabuhan Sungai Duku", "Pekanbaru");
  const tujuan = await pelabuhan(
    "SLP",
    "Pelabuhan Tanjung Harapan",
    "Selatpanjang",
  );

  // jam: [berangkat, kapal jalan dari tempat transit, tiba], semuanya WIB
  // hari: 0 = Minggu ... 6 = Sabtu, dikosongkan = tiap hari
  // hariBalik = hari berangkat arah sebaliknya, dengan jam yang sama
  const buton = "Pelabuhan Tanjung Buton";
  const armada = [
    {
      name: "KM Jelatik",
      seats: 188,
      cargo: 5000,
      price: 167000,
      hari: [2, 4, 6], // Pekanbaru -> Selatpanjang
      hariBalik: [1, 3, 5], // Selatpanjang -> Pekanbaru, kapalnya cuma satu
      jam: [["16:00", null, "08:00"]],
    },
    {
      name: "Nagaline",
      seats: 102,
      cargo: 1000,
      price: 235000,
      transit: {
        transitVehicle: "BUS",
        transitFrom: "Pelabuhan Perawang",
        transitTo: buton,
      },
      jam: [
        ["08:45", "11:00", "12:00"],
        ["13:00", "15:10", "16:10"],
      ],
    },
    {
      name: "Meranti Express",
      seats: 108,
      cargo: 1000,
      price: 235000,
      transit: { transitVehicle: "MOBIL", transitTo: buton },
      jam: [
        ["08:00", "10:45", "11:45"],
        ["13:00", "15:30", "16:30"],
      ],
    },
    {
      name: "Verando",
      seats: 80,
      cargo: 500,
      price: 240000,
      transit: { transitVehicle: "MOBIL", transitTo: buton },
      jam: [
        ["05:30", "09:00", "10:00"],
        ["06:00", "10:30", "11:30"],
        ["10:00", "14:00", "15:00"],
      ],
    },
  ];

  const HARI = 24 * 60 * 60 * 1000;
  const waktu = (tanggal, jam) => new Date(`${tanggal}T${jam}:00+07:00`);

  // Jadwal 14 hari mulai Minggu, 10 Januari 2027
  const buatJadwal = (daftarJam, hariJalan) => {
    const jadwal = [];
    for (let i = 0; i < 14; i++) {
      const hari = new Date(Date.UTC(2027, 0, 10 + i));
      if (hariJalan && !hariJalan.includes(hari.getUTCDay())) continue;
      const tanggal = hari.toISOString().slice(0, 10);
      for (const [berangkat, transit, tiba] of daftarJam) {
        const departureAt = waktu(tanggal, berangkat);
        let arrivalAt = waktu(tanggal, tiba);
        if (arrivalAt < departureAt)
          arrivalAt = new Date(arrivalAt.getTime() + HARI); // tiba besoknya
        jadwal.push({
          departureAt,
          transitAt: transit && waktu(tanggal, transit),
          arrivalAt,
        });
      }
    }
    return jadwal;
  };

  for (const a of armada) {
    // Kapal yang sudah ada dilewati, jadi seeder aman dijalankan berulang
    if (await prisma.ship.findFirst({ where: { name: a.name } })) continue;

    const ship = await prisma.ship.create({
      data: { name: a.name, seatCapacity: a.seats, cargoCapacityKg: a.cargo },
    });

    const arah = [{ dari: asal, ke: tujuan, hari: a.hari }];
    if (a.hariBalik) arah.push({ dari: tujuan, ke: asal, hari: a.hariBalik });

    for (const { dari, ke, hari: hariJalan } of arah) {
      const jadwal = buatJadwal(a.jam, hariJalan);
      const route = await prisma.route.create({
        data: {
          originPortId: dari.id,
          destPortId: ke.id,
          durationMinutes:
            (jadwal[0].arrivalAt - jadwal[0].departureAt) / 60000,
          basePrice: a.price,
          ...a.transit,
        },
      });
      await prisma.schedule.createMany({
        data: jadwal.map((j) => ({
          ...j,
          shipId: ship.id,
          routeId: route.id,
          availableSeats: a.seats,
          availableCargoKg: a.cargo,
        })),
      });
    }
  }
  console.log("Seeder selesai!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
