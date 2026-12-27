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

  // jam: [berangkat, kendaraan terakhir jalan dari tempat transit, tiba], WIB
  // hari: 0 = Minggu ... 6 = Sabtu, dikosongkan = tiap hari
  // balik = Selatpanjang -> Pekanbaru; yang tidak ditulis sama dengan berangkat
  // Jam berangkat balik Verando dari berita Juni 2025. Jam balik Nagaline dan
  // Meranti Express, serta semua jam transit & tiba balik, masih PERKIRAAN
  const buton = "Pelabuhan Tanjung Buton";
  const armada = [
    {
      name: "KM Jelatik",
      seats: 188,
      cargo: 5000,
      price: 167000,
      hari: [2, 4, 6], // Pekanbaru -> Selatpanjang
      balik: { hari: [1, 3, 5] }, // selang-seling, kapalnya cuma satu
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
      balik: {
        transit: {
          transitVehicle: "BUS",
          transitFrom: buton,
          transitTo: "Pelabuhan Perawang",
        },
        jam: [
          ["08:00", "10:30", "11:15"],
          ["13:00", "15:30", "16:15"],
        ],
      },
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
      balik: {
        transit: { transitVehicle: "MOBIL", transitFrom: buton },
        jam: [
          ["08:00", "09:15", "11:45"],
          ["13:00", "14:15", "16:45"],
        ],
      },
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
      balik: {
        transit: { transitVehicle: "MOBIL", transitFrom: buton },
        jam: [
          ["09:00", "10:15", "13:30"],
          ["10:30", "11:45", "15:00"],
          ["13:00", "14:15", "17:30"],
        ],
      },
    },
  ];

  const HARI = 24 * 60 * 60 * 1000;
  const waktu = (tanggal, jam) => new Date(`${tanggal}T${jam}:00+07:00`);

  // Jadwal 30 hari mulai hari ini. Menjalankan seeder lagi lain hari akan
  // menambah tanggal yang belum ada, tanpa menghapus jadwal dan pesanan lama
  const JUMLAH_HARI = 30;
  const hariIni = new Date(
    new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" }),
  );
  const buatJadwal = (daftarJam, hariJalan) => {
    const jadwal = [];
    for (let i = 0; i < JUMLAH_HARI; i++) {
      const hari = new Date(hariIni.getTime() + i * HARI);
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
    // Kapal, rute, dan jadwal yang sudah ada dipakai lagi, tidak dibuat dobel
    const ship =
      (await prisma.ship.findFirst({ where: { name: a.name } })) ||
      (await prisma.ship.create({
        data: { name: a.name, seatCapacity: a.seats, cargoCapacityKg: a.cargo },
      }));

    const arah = [
      { ...a, dari: asal, ke: tujuan },
      { ...a, ...a.balik, dari: tujuan, ke: asal },
    ];

    for (const { dari, ke, hari, jam, transit } of arah) {
      const jadwal = buatJadwal(jam, hari);
      const pelabuhanRute = { originPortId: dari.id, destPortId: ke.id };
      const lama = await prisma.route.findFirst({
        where: { ...pelabuhanRute, schedules: { some: { shipId: ship.id } } },
        include: { schedules: { where: { shipId: ship.id } } },
      });
      const route =
        lama ||
        (await prisma.route.create({
          data: {
            ...pelabuhanRute,
            durationMinutes:
              (jadwal[0].arrivalAt - jadwal[0].departureAt) / 60000,
            basePrice: a.price,
            ...transit,
          },
        }));
      const sudahAda = new Set(
        lama?.schedules.map((s) => s.departureAt.getTime()),
      );
      await prisma.schedule.createMany({
        data: jadwal
          .filter((j) => !sudahAda.has(j.departureAt.getTime()))
          .map((j) => ({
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
