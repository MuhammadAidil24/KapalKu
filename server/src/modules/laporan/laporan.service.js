const prisma = require("../../config/prisma");
const { hariIni, kunci, rentang, tambahHari } = require("../../utils/tanggal");

const jumlahkan = (daftar) => daftar.reduce((total, p) => total + p.amount, 0);

// Token pembayaran (externalRef) sengaja tidak ikut dikirim
const untukAdmin = {
  id: true,
  method: true,
  provider: true,
  amount: true,
  status: true,
  paidAt: true,
  verifiedBy: true,
  booking: {
    select: {
      code: true,
      type: true,
      status: true,
      createdAt: true,
      user: { select: { name: true, email: true } },
      passengers: { select: { name: true } },
      cargoItems: { select: { description: true } },
      refunds: { select: { amount: true, status: true } },
      schedule: {
        select: {
          departureAt: true,
          ship: { select: { name: true } },
          route: {
            select: {
              origin: { select: { city: true } },
              destination: { select: { city: true } },
            },
          },
        },
      },
    },
  },
};

// Payment hanya menyimpan id petugas, jadi namanya diambil terpisah
async function namaPetugas(daftarId) {
  const petugas = await prisma.user.findMany({
    where: { id: { in: [...new Set(daftarId)].filter(Boolean) } },
    select: { id: true, name: true },
  });
  return new Map(petugas.map((p) => [p.id, p.name]));
}

const LUNAS = { status: "SUCCESS" };
const MENUNGGU = { status: "PENDING", booking: { status: "PENDING" } };
const BATAL = {
  OR: [
    { status: "FAILED" },
    { status: "PENDING", booking: { status: { not: "PENDING" } } },
  ],
};
const STATUS = { LUNAS, MENUNGGU, BATAL };

exports.pembayaran = async ({
  dari,
  sampai,
  method,
  status,
  shipId,
  q,
  page,
  limit,
}) => {
  const waktu = rentang(dari, sampai);
  // Yang lunas dihitung dari tanggal bayar, yang belum dari tanggal pesan
  const periode = {
    OR: [{ paidAt: waktu }, { paidAt: null, booking: { createdAt: waktu } }],
  };
  const saring = [periode];
  if (method) saring.push({ method });
  if (status) saring.push(STATUS[status]);
  if (shipId) saring.push({ booking: { schedule: { shipId } } });
  if (q)
    saring.push({
      booking: {
        OR: [
          { code: { contains: q } },
          { user: { name: { contains: q } } },
          { user: { email: { contains: q } } },
          { passengers: { some: { name: { contains: q } } } },
        ],
      },
    });
  const where = { AND: saring };

  const [total, items, lunas, menunggu, batal] = await Promise.all([
    prisma.payment.count({ where }),
    prisma.payment.findMany({
      where,
      orderBy: { id: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      select: untukAdmin,
    }),
    // Ringkasan mengikuti periode saja, tidak ikut filter lain
    prisma.payment.groupBy({
      by: ["method", "verifiedBy"],
      where: { ...LUNAS, paidAt: waktu },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.payment.count({ where: { AND: [periode, MENUNGGU] } }),
    prisma.payment.count({ where: { AND: [periode, BATAL] } }),
  ]);

  const nama = await namaPetugas([
    ...items.map((p) => p.verifiedBy),
    ...lunas.map((g) => g.verifiedBy),
  ]);
  const kelompok = lunas.map((g) => ({
    method: g.method,
    petugas: nama.get(g.verifiedBy) ?? null,
    amount: g._sum.amount,
    jumlah: g._count,
  }));
  const rekap = (cara) => {
    const milik = kelompok.filter((g) => g.method === cara);
    return {
      total: jumlahkan(milik),
      jumlah: milik.reduce((n, g) => n + g.jumlah, 0),
    };
  };

  return {
    dari,
    sampai,
    items: items.map(({ verifiedBy, ...p }) => ({
      ...p,
      petugas: nama.get(verifiedBy) ?? null,
    })),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    ringkasan: {
      online: rekap("ONLINE"),
      tunai: rekap("OFFLINE"),
      menunggu,
      batal,
      // Uang yang harus ada di laci tiap petugas
      kasPetugas: kelompok
        .filter((g) => g.method === "OFFLINE")
        .map(({ petugas, amount, jumlah }) => ({ petugas, amount, jumlah })),
    },
  };
};

async function penjualan(days) {
  const sampai = hariIni();
  const dari = tambahHari(sampai, 1 - days);
  const transaksi = await prisma.payment.findMany({
    where: { ...LUNAS, paidAt: rentang(dari, sampai) },
    select: {
      amount: true,
      method: true,
      paidAt: true,
      booking: {
        select: {
          refunds: { where: { status: "APPROVED" }, select: { amount: true } },
          schedule: { select: { ship: { select: { name: true } } } },
        },
      },
    },
  });

  const harian = Array.from({ length: days }, (_, i) => ({
    tanggal: tambahHari(dari, i),
    online: 0,
    tunai: 0,
  }));
  const perTanggal = new Map(harian.map((h) => [h.tanggal, h]));
  const kapal = await prisma.ship.findMany({ orderBy: { id: "asc" } });
  const perKapal = new Map(
    kapal.map((k) => [k.name, { kapal: k.name, total: 0, pesanan: 0 }]),
  );
  for (const t of transaksi) {
    const kolom = t.method === "OFFLINE" ? "tunai" : "online";
    perTanggal.get(kunci(t.paidAt))[kolom] += t.amount;
    const k = perKapal.get(t.booking.schedule.ship.name);
    k.total += t.amount;
    k.pesanan++;
  }

  return {
    dari,
    sampai,
    harian,
    perKapal: [...perKapal.values()].sort((a, b) => b.total - a.total),
    total: jumlahkan(transaksi),
    // Refund yang disetujui untuk pesanan di periode ini
    refund: jumlahkan(transaksi.flatMap((t) => t.booking.refunds)),
  };
}

exports.dashboard = async (days) => {
  const tanggal = hariIni();
  const jadwalHariIni = {
    departureAt: rentang(tanggal),
    status: { not: "CANCELLED" },
  };
  const masukPada = (hari) =>
    prisma.payment.aggregate({
      where: { ...LUNAS, paidAt: rentang(hari) },
      _sum: { amount: true },
      _count: true,
    });
  const hitungPenumpang = (status) =>
    prisma.passenger.count({
      where: { booking: { status, schedule: jadwalHariIni } },
    });

  const [
    masuk,
    kemarin,
    penumpang,
    sudahNaik,
    belumBayar,
    kapal,
    terbaru,
    jual,
  ] = await Promise.all([
    masukPada(tanggal),
    masukPada(tambahHari(tanggal, -1)),
    hitungPenumpang({ in: ["PAID", "CHECKED_IN"] }),
    hitungPenumpang("CHECKED_IN"),
    prisma.booking.aggregate({
      where: { status: "PENDING", expiredAt: { gt: new Date() } },
      _sum: { totalPrice: true },
      _count: true,
    }),
    prisma.ship.findMany({
      orderBy: { id: "asc" },
      include: {
        schedules: {
          where: { departureAt: rentang(tanggal) },
          orderBy: { departureAt: "asc" },
          include: { route: { include: { origin: true, destination: true } } },
        },
      },
    }),
    prisma.payment.findMany({
      where: LUNAS,
      orderBy: { paidAt: "desc" },
      take: 6,
      select: untukAdmin,
    }),
    penjualan(days),
  ]);

  return {
    tanggal,
    uangMasuk: { total: masuk._sum.amount ?? 0, jumlah: masuk._count },
    uangKemarin: kemarin._sum.amount ?? 0,
    penumpang: { total: penumpang, sudahNaik },
    belumBayar: {
      total: belumBayar._sum.totalPrice ?? 0,
      jumlah: belumBayar._count,
    },
    kapal,
    terbaru: terbaru.map(({ verifiedBy, ...p }) => p),
    penjualan: jual,
  };
};
