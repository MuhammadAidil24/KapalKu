// Membaca maksud pertanyaan memakai kata kunci, tanpa AI
const { hariIni, tambahHari } = require("../../utils/tanggal");

const HARI = ["minggu", "senin", "selasa", "rabu", "kamis", "jumat", "sabtu"];
const BULAN = [
  "januari",
  "februari",
  "maret",
  "april",
  "mei",
  "juni",
  "juli",
  "agustus",
  "september",
  "oktober",
  "november",
  "desember",
];

// Urutannya penting: yang di atas dicek lebih dulu
const TOPIK = [
  [
    "CUACA",
    /cuaca|ombak|gelombang|badai|hujan|bmkg|telepon|telpon|whatsapp|\bwa\b|call center/,
  ],
  [
    "RESCHEDULE",
    /reschedule|(ganti|ubah|pindah|geser) (jadwal|tanggal|jam|hari)/,
  ],
  [
    "FASILITAS",
    /fasilitas|toilet|\bwc\b|\bac\b|wifi|colokan|makan|kantin|musala|mushola/,
  ],
  ["REFUND", /refund|batal|cancel|uang.*(kembali|balik)/],
  ["BARANG", /barang|kargo|cargo|paket|muatan|kirim|motor|mobil|kendaraan/],
  ["CHECKIN", /check ?in|\bqr\b|e ?tiket|e ?ticket|boarding|cetak/],
  ["BAYAR", /bayar|qris|transfer|virtual account|\bva\b|tunai|\bcash\b|loket/],
  [
    "CARA_PESAN",
    /(cara|gimana|bagaimana|langkah).*(pesan|beli|booking|daftar)/,
  ],
  ["TRANSIT", /transit|langsung/],
  [
    "KAPAL",
    /kapasitas|muat berapa|berapa (orang|lantai)|denah|susunan|detail|info|tentang|berapa lama|lama perjalanan|durasi|(kapal|armada) apa (saja|aja)|(daftar|semua) kapal/,
  ],
  ["PELABUHAN", /pelabuhan|dermaga|lokasi|alamat/],
  [
    "JADWAL",
    /jadwal|kapal|jam|berangkat|tiket|harga|tarif|ongkos|murah|berapa|kursi|kamar|sisa|kosong|penuh|habis|tersedia|rute|kapan/,
  ],
  ["SAPAAN", /^(halo|hai|hi|hello|assalam|pagi|siang|sore|malam|selamat|p$)/],
  ["TERIMA_KASIH", /makasih|terima ?kasih|thanks/],
];

const rapikan = (teks) =>
  teks
    .toLowerCase()
    .replace(/jum'at/g, "jumat")
    .replace(/selat\s+panjang/g, "selatpanjang")
    .replace(/[^a-z0-9/]+/g, " ")
    .trim();

function bacaTanggal(teks) {
  const sekarang = hariIni();
  if (/\blusa\b/.test(teks)) return tambahHari(sekarang, 2);
  if (/\b(besok|besuk)\b/.test(teks)) return tambahHari(sekarang, 1);
  if (/\b(hari ini|sekarang|nanti|malam ini|sore ini|siang ini)\b/.test(teks))
    return sekarang;

  // 28 desember, 28 des 2026, 28/12, 28/12/2026
  const kata = teks.match(/\b(\d{1,2}) ([a-z]{3,9})(?: (\d{4}))?\b/);
  const garis = teks.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?\b/);
  const cocok = garis || kata;
  if (cocok) {
    const [, tgl, bln, thn] = cocok;
    const bulan = garis
      ? Number(bln)
      : BULAN.findIndex((b) => b.startsWith(bln)) + 1;
    const buat = (tahun) => {
      const t = new Date(Date.UTC(tahun, bulan - 1, Number(tgl)));
      // 30 Februari otomatis bergeser ke Maret, jadi dianggap bukan tanggal
      return bulan >= 1 &&
        t.getUTCMonth() === bulan - 1 &&
        t.getUTCDate() === Number(tgl)
        ? t.toISOString().slice(0, 10)
        : null;
    };
    const tahunIni = Number(sekarang.slice(0, 4));
    const hasil = buat(Number(thn) || tahunIni);
    // "3 januari" yang ditanyakan bulan Desember berarti tahun depan
    if (hasil && !thn && hasil < sekarang) return buat(tahunIni + 1);
    if (hasil) return hasil;
  }

  const hariSekarang = new Date(`${sekarang}T00:00:00Z`).getUTCDay();
  // "minggu depan" = Senin pekan depan, kecuali ditulis "hari minggu depan"
  if (/(?<!hari )(minggu|pekan) depan/.test(teks))
    return tambahHari(sekarang, (1 - hariSekarang + 7) % 7 || 7);

  // Nama hari = hari terdekat. "minggu ini" artinya pekan ini, bukan hari Minggu
  const tanpaPekan = teks.replace(/(?<!hari )minggu ini/g, "");
  const hari = HARI.findIndex((h) => new RegExp(`\\b${h}\\b`).test(tanpaPekan));
  if (hari < 0) return null;
  return tambahHari(sekarang, (hari - hariSekarang + 7) % 7);
}

// Asal & tujuan dari nama kota, kode, atau nama pelabuhan yang disebut
function bacaArah(teks, ports) {
  const disebut = [];
  for (const p of ports) {
    const nama = [p.city, p.code, p.name.replace(/pelabuhan/i, "")].map(
      rapikan,
    );
    const letak = nama
      .map((n) => teks.search(new RegExp(`\\b${n}\\b`)))
      .filter((i) => i >= 0);
    if (letak.length) {
      const mulai = Math.min(...letak);
      const depan = teks.slice(0, mulai);
      disebut.push({
        id: p.id,
        mulai,
        tujuan: /\b(ke|tujuan|menuju|sampai|tiba di)( kota| pelabuhan)? $/.test(
          depan,
        ),
        asal: /\b(dari|asal)( kota| pelabuhan)? $/.test(depan),
      });
    }
  }
  if (!disebut.length) return {};
  disebut.sort((a, b) => a.mulai - b.mulai);
  if (disebut.length === 1) {
    const [satu] = disebut;
    return satu.asal ? { asalId: satu.id } : { tujuanId: satu.id };
  }
  const tujuan =
    disebut.find((d) => d.tujuan) ||
    disebut.find((d) => !d.asal && d !== disebut[0]) ||
    disebut[1];
  const asal = disebut.find((d) => d !== tujuan);
  return { asalId: asal.id, tujuanId: tujuan.id };
}

// "KM Jelatik" cukup disebut "jelatik"
const bacaKapal = (teks, ships) =>
  ships.find((s) =>
    rapikan(s.name)
      .split(" ")
      .some(
        (k) =>
          k.length > 3 &&
          k !== "express" &&
          new RegExp(`\\b${k}\\b`).test(teks),
      ),
  );

exports.bacaPertanyaan = (pesan, { ports, ships }) => {
  const teks = rapikan(pesan);
  const arah = bacaArah(teks, ports);
  const tanggal = bacaTanggal(teks);
  const kapalId = bacaKapal(teks, ships)?.id;
  const topik = TOPIK.find(([, pola]) => pola.test(teks))?.[0];
  const adaRincian = tanggal || kapalId || arah.asalId || arah.tujuanId;
  return {
    // "kalau besok?" atau "Verando" saja dianggap menanyakan jadwal
    topik:
      adaRincian && (!topik || topik === "SAPAAN")
        ? "JADWAL"
        : topik || "TIDAK_TAHU",
    ...arah,
    tanggal,
    kapalId,
    termurah: /murah/.test(teks),
    tanyaPenuh: /penuh|habis|kosong|sisa|tersedia/.test(teks),
  };
};
