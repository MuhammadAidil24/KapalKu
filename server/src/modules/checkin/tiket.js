const crypto = require("crypto");

// Isi kode QR: 32 karakter acak yang dicocokkan ke database. Tidak bisa ditebak dan
// tidak memuat data apa pun, jadi QR buatan sendiri pasti tidak ditemukan
const buatToken = () => crypto.randomBytes(24).toString("base64url");

// Satu booking satu tiket. Aman dipanggil berkali-kali
exports.terbitkanTiket = async (db, booking) => {
  const where = { bookingId: booking.id };
  const lama = await db.ticket.findUnique({ where });
  if (lama) return lama;
  try {
    return await db.ticket.create({
      data: {
        bookingId: booking.id,
        token: buatToken(),
        expiresAt: booking.schedule.arrivalAt,
      },
    });
  } catch (e) {
    // P2002: permintaan lain baru saja menerbitkannya
    if (e.code === "P2002") return db.ticket.findUnique({ where });
    throw e;
  }
};
