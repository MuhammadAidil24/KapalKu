// Satu-satunya tempat aturan nomor kursi. Kalau susunan di desain berubah, ubah di sini
const KOLOM = ["A", "B", "C", "D"]; // A B | lorong | C D

// Kapasitas 200 -> 1A, 1B, 1C, 1D, 2A, ... 50D
exports.buatDenah = (kapasitas) =>
  Array.from({ length: kapasitas }, (_, i) => {
    const row = Math.floor(i / KOLOM.length) + 1;
    const column = KOLOM[i % KOLOM.length];
    return { number: `${row}${column}`, row, column };
  });
