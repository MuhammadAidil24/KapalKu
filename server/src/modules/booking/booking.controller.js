const service = require("./booking.service");

const { BookingError } = service;

const sukses = (res, data, code = 200) =>
  res.status(code).json({ success: true, data });

// Pembungkus semua handler: BookingError tampil apa adanya, error lain disembunyikan
const tangani = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (e) {
    if (!(e instanceof BookingError)) console.error(e);
    res.status(e instanceof BookingError ? e.status : 500).json({
      success: false,
      message:
        e instanceof BookingError ? e.message : "Terjadi kesalahan server",
    });
  }
};

const teks = (nilai, nama, maks = 191) => {
  const t = typeof nilai === "string" ? nilai.trim() : "";
  if (!t) throw new BookingError(`${nama} wajib diisi`);
  if (t.length > maks)
    throw new BookingError(`${nama} maksimal ${maks} karakter`);
  return t;
};

const angka = (nilai, nama, { min, maks, bulat = false }) => {
  const kosong = nilai === undefined || nilai === null || nilai === "";
  const n = Number(nilai);
  if (kosong || !Number.isFinite(n) || (bulat && !Number.isInteger(n)))
    throw new BookingError(
      `${nama} harus berupa angka${bulat ? " bulat" : ""}`,
    );
  if (n < min || n > maks)
    throw new BookingError(`${nama} harus ${min} sampai ${maks}`);
  return n;
};

const pilihan = (nilai, nama, boleh) => {
  if (!boleh.includes(nilai))
    throw new BookingError(`${nama} harus salah satu dari ${boleh.join(", ")}`);
  return nilai;
};

const daftar = (nilai, nama) => {
  if (!Array.isArray(nilai) || nilai.length === 0)
    throw new BookingError(`Minimal 1 ${nama}`);
  return nilai;
};

const idJadwal = (nilai) =>
  angka(nilai, "scheduleId", {
    min: 1,
    maks: 2147483647,
    bulat: true,
  });

// GET /api/bookings/seats/:scheduleId (tanpa login)
exports.denah = tangani(async (req, res) =>
  sukses(res, await service.denahJadwal(idJadwal(req.params.scheduleId))),
);

// POST /api/bookings/passenger
// { scheduleId, passengers: [{ name, gender: LAKI_LAKI|PEREMPUAN, age, seatNumber }] }
exports.buatPenumpang = tangani(async (req, res) => {
  const scheduleId = idJadwal(req.body?.scheduleId);
  const passengers = daftar(req.body.passengers, "penumpang").map((p, i) => ({
    name: teks(p?.name, `Nama penumpang ${i + 1}`),
    gender: pilihan(p?.gender, `Jenis kelamin penumpang ${i + 1}`, [
      "LAKI_LAKI",
      "PEREMPUAN",
    ]),
    age: angka(p?.age, `Umur penumpang ${i + 1}`, {
      min: 0,
      maks: 120,
      bulat: true,
    }),
    seatNumber: teks(
      p?.seatNumber,
      `Kursi penumpang ${i + 1}`,
      10,
    ).toUpperCase(),
  }));
  if (new Set(passengers.map((p) => p.seatNumber)).size < passengers.length)
    throw new BookingError("Kursi tiap penumpang harus berbeda");

  sukses(
    res,
    await service.buatBookingPenumpang(req.user.id, { scheduleId, passengers }),
    201,
  );
});

// POST /api/bookings/cargo
// { scheduleId, cargoItems: [{ description, weightKg, lengthCm, widthCm, heightCm }] }
exports.buatBarang = tangani(async (req, res) => {
  const scheduleId = idJadwal(req.body?.scheduleId);
  const cargoItems = daftar(req.body.cargoItems, "barang").map((b, i) => {
    const ukuran = (nilai, nama, maks) =>
      angka(nilai, `${nama} barang ${i + 1}`, { min: 0.1, maks });
    return {
      description: teks(b?.description, `Nama barang ${i + 1}`),
      weightKg: ukuran(b.weightKg, "Berat", 100000),
      lengthCm: ukuran(b.lengthCm, "Panjang", 2000),
      widthCm: ukuran(b.widthCm, "Lebar", 2000),
      heightCm: ukuran(b.heightCm, "Tinggi", 2000),
    };
  });

  sukses(
    res,
    await service.buatBookingBarang(req.user.id, { scheduleId, cargoItems }),
    201,
  );
});

// GET /api/bookings/me
exports.daftarSaya = tangani(async (req, res) =>
  sukses(res, await service.daftarBooking(req.user.id)),
);

// GET /api/bookings/:code
exports.detail = tangani(async (req, res) =>
  sukses(res, await service.detailBooking(req.params.code, req.user.id)),
);

// PATCH /api/bookings/:code/cancel  { reason } (opsional)
exports.batalkan = tangani(async (req, res) => {
  const reason = req.body?.reason
    ? teks(req.body.reason, "Alasan")
    : "Dibatalkan oleh pemesan";
  sukses(
    res,
    await service.batalkanBooking(req.params.code, req.user.id, reason),
  );
});
