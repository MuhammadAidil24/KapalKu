// Satu-satunya tempat susunan kursi tiap kapal. Denahnya rancangan sendiri untuk
// simulasi, jumlahnya sama dengan seatCapacity di seed.js
const SUSUNAN = {
  "KM Jelatik": { kasur: [24, 23] }, // panjang barisan tiap lantai
  Nagaline: { kiri: 3, kanan: 3 },
  "Meranti Express": { kiri: 3, kanan: 3 },
  Verando: { kiri: 2, kanan: 2 },
};
const BAKU = { kiri: 2, kanan: 2 }; // kapal lain yang belum punya susunan

// Kursi: 1A, 1B, ... Huruf dihitung dari kiri, baris 1 paling depan
function denahKursi(kapasitas, { kiri, kanan }) {
  const lebar = kiri + kanan;
  return Array.from({ length: kapasitas }, (_, i) => {
    const row = Math.floor(i / lebar) + 1;
    const column = i % lebar;
    return { number: `${row}${"ABCDEFGH"[column]}`, deck: 1, row, column };
  });
}

// Ranjang tingkat di sisi kiri dan kanan lorong. Nomornya menurun per kolom:
// kiri atas, kiri bawah, kanan atas, kanan bawah, lalu lanjut ke lantai berikutnya.
// Lantai 1: 1-24, 25-48, 49-72, 73-96. Lantai 2: 97-119, 120-142, 143-165, 166-188
function denahKasur(lantai) {
  const hasil = [];
  lantai.forEach((panjang, l) => {
    ["ATAS", "BAWAH", "ATAS", "BAWAH"].forEach((level, column) => {
      for (let row = 1; row <= panjang; row++) {
        const number = `${hasil.length + 1}`;
        hasil.push({ number, deck: l + 1, row, column, level });
      }
    });
  });
  return hasil;
}

exports.buatDenah = (ship) => {
  const s = SUSUNAN[ship.name] || BAKU;
  return s.kasur ? denahKasur(s.kasur) : denahKursi(ship.seatCapacity, s);
};
