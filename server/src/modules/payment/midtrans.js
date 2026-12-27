const crypto = require("crypto");

// Dibaca saat dipakai, supaya server tetap bisa jalan walau key belum diisi
const produksi = () => process.env.MIDTRANS_IS_PRODUCTION === "true";
const alamat = (bagian) =>
  `https://${bagian}${produksi() ? "" : ".sandbox"}.midtrans.com`;

function serverKey() {
  const key = process.env.MIDTRANS_SERVER_KEY;
  if (!key) throw new Error("MIDTRANS_SERVER_KEY belum diisi di server/.env");
  return key;
}

async function panggil(url, opsi = {}) {
  const res = await fetch(url, {
    ...opsi,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Basic ${Buffer.from(`${serverKey()}:`).toString("base64")}`,
    },
    signal: AbortSignal.timeout(10000),
  });
  return { status: res.status, isi: await res.json().catch(() => ({})) };
}

exports.sandbox = () => !produksi();

// Yang dibutuhkan browser untuk membuka popup. Client Key memang boleh dilihat umum
exports.infoPopup = () => ({
  clientKey: process.env.MIDTRANS_CLIENT_KEY || "",
  snapUrl: `${alamat("app")}/snap/snap.js`,
});

// Membuat halaman pembayaran, mengembalikan token untuk popup
exports.buatTransaksi = async (data) => {
  const { status, isi } = await panggil(
    `${alamat("app")}/snap/v1/transactions`,
    {
      method: "POST",
      body: JSON.stringify(data),
    },
  );
  if (!isi.token)
    throw new Error(
      `Midtrans menolak (${status}): ${JSON.stringify(isi.error_messages || isi)}`,
    );
  return isi.token;
};

// null = pembeli belum memilih cara bayar, jadi transaksinya belum ada di Midtrans
exports.cekStatus = async (orderId) => {
  const { status, isi } = await panggil(
    `${alamat("api")}/v2/${encodeURIComponent(orderId)}/status`,
  );
  if (status === 404 || isi.status_code === "404") return null;
  if (!isi.transaction_status)
    throw new Error(
      `Cek status Midtrans gagal (${status}): ${isi.status_message}`,
    );
  return isi;
};

// Menutup pembayaran online karena pembeli jadi membayar tunai di loket.
// Selesai tanpa error berarti pesanan ini sudah tidak bisa dibayar online
exports.tutupTransaksi = async (orderId, token) => {
  const transaksi = await exports.cekStatus(orderId);
  const mati = ["deny", "cancel", "expire", "failure"];
  if (transaksi && !mati.includes(transaksi.transaction_status)) {
    const { isi } = await panggil(
      `${alamat("api")}/v2/${encodeURIComponent(orderId)}/cancel`,
      { method: "POST" },
    );
    if (isi.status_code !== "200")
      throw new Error(`Midtrans menolak pembatalan: ${isi.status_message}`);
  }

  // Popup yang masih terbuka juga ditutup, supaya tidak dipakai memilih cara bayar lain
  const { status, isi } = await panggil(
    `${alamat("app")}/snap/v1/transactions/${encodeURIComponent(token)}/cancel`,
    { method: "POST" },
  );
  const pesan = JSON.stringify(isi.error_messages || isi);
  const tertutup =
    isi.canceled_at || transaksi || /already cancell?ed|not found/i.test(pesan);
  if (!tertutup)
    throw new Error(`Popup Midtrans gagal ditutup (${status}): ${pesan}`);
};

// Memastikan notifikasi benar-benar dikirim Midtrans, bukan orang iseng
exports.tandaTanganSah = (n) => {
  const hitung = crypto
    .createHash("sha512")
    .update(`${n?.order_id}${n?.status_code}${n?.gross_amount}${serverKey()}`)
    .digest();
  const kiriman = Buffer.from(String(n?.signature_key), "hex");
  return (
    kiriman.length === hitung.length && crypto.timingSafeEqual(kiriman, hitung)
  );
};
