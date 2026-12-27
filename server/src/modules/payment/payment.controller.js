const prisma = require("../../config/prisma");
const midtrans = require("../../services/midtransService");

// POST /api/payments/create - Buat payment Midtrans
exports.createPayment = async (req, res) => {
  try {
    const { bookingId } = req.body;
    const userId = req.user.id;

    if (!bookingId) {
      return res.status(400).json({ success: false, message: "bookingId wajib diisi" });
    }

    const booking = await prisma.booking.findUnique({
      where: { id: parseInt(bookingId) },
      include: { user: true, payment: true },
    });

    console.log("=== BOOKING DATA ===");
    console.log("Booking:", JSON.stringify(booking, null, 2));

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking tidak ditemukan" });
    }

    if (booking.userId !== userId) {
      return res.status(403).json({ success: false, message: "Akses ditolak" });
    }

    if (booking.payment) {
      const paymentAge = Date.now() - new Date(booking.payment.createdAt).getTime();
      const fifteenMinutes = 15 * 60 * 1000;

      // Block: Already paid
      if (booking.payment.status === "SUCCESS") {
        return res.status(400).json({ 
          success: false, 
          message: "Pembayaran sudah berhasil" 
        });
      }

      // Block: PENDING < 15 minutes (still active)
      if (booking.payment.status === "PENDING" && paymentAge < fifteenMinutes) {
        const remainingMinutes = Math.ceil((fifteenMinutes - paymentAge) / 60000);
        return res.status(400).json({ 
          success: false, 
          message: `Pembayaran masih aktif. Silakan selesaikan atau tunggu ${remainingMinutes} menit untuk membuat pembayaran baru.`,
          remainingTime: remainingMinutes
        });
      }

      // Auto-delete: PENDING ≥ 15min, FAILED, CANCELLED (hangus langsung)
      console.log(`Auto-deleting ${booking.payment.status} payment (age: ${Math.floor(paymentAge/60000)} minutes)`);
      await prisma.payment.delete({ where: { id: booking.payment.id } });
    }

    const orderId = `ORDER-${booking.code}-${Date.now()}`;

    // Request ke Midtrans Snap API
    const snapData = {
      transaction_details: {
        order_id: orderId,
        gross_amount: booking.totalPrice,
      },
      customer_details: {
        first_name: booking.user?.name || "Guest",
        email: booking.user?.email || "guest@kapalku.com",
        phone: booking.user?.phone || "",
      },
      item_details: [
        {
          id: booking.id,
          price: booking.totalPrice,
          quantity: 1,
          name: `Tiket ${booking.type} - ${booking.code}`,
        },
      ],
    };

    console.log("=== SNAP DATA ===");
    console.log(JSON.stringify(snapData, null, 2));

    const midtransResponse = await midtrans.createSnapTransaction(snapData);

    // Simpan payment record
    const payment = await prisma.payment.create({
      data: {
        bookingId: booking.id,
        method: "ONLINE",
        amount: booking.totalPrice,
        status: "PENDING",
        provider: "MIDTRANS",
        externalRef: orderId,
        proofUrl: null,
      },
    });

    res.status(201).json({
      success: true,
      message: "Payment link berhasil dibuat",
      data: {
        paymentId: payment.id,
        orderId: orderId,
        snapToken: midtransResponse.token,
        redirectUrl: midtransResponse.redirect_url,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: err.message || "Terjadi kesalahan server" });
  }
};

// POST /api/payments/webhook - Terima notifikasi dari Midtrans
exports.handleWebhook = async (req, res) => {
  try {
    const { order_id, status_code, gross_amount, signature_key, transaction_status, fraud_status } = req.body;

    // Verifikasi signature
    const isValid = midtrans.verifySignature(
      order_id,
      status_code,
      gross_amount,
      process.env.MIDTRANS_SERVER_KEY,
      signature_key
    );

    if (!isValid) {
      return res.status(403).json({ success: false, message: "Invalid signature" });
    }

    // Extract booking code dari order_id (ORDER-BOOK123-timestamp)
    const bookingCode = order_id.split("-")[1];
    const booking = await prisma.booking.findUnique({
      where: { code: bookingCode },
      include: { payment: true },
    });

    if (!booking || !booking.payment) {
      return res.status(404).json({ success: false, message: "Payment tidak ditemukan" });
    }

    const newStatus = midtrans.mapStatus(transaction_status, fraud_status);

    // Update payment & booking status
    await prisma.payment.update({
      where: { id: booking.payment.id },
      data: {
        status: newStatus,
        paidAt: newStatus === "SUCCESS" ? new Date() : null,
      },
    });

    if (newStatus === "SUCCESS") {
      await prisma.booking.update({
        where: { id: booking.id },
        data: { status: "PAID" },
      });
    }

    res.json({ success: true, message: "Webhook processed" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Webhook error" });
  }
};

// POST /api/payments/manual - Admin catat pembayaran manual (FR-05)
exports.manualPayment = async (req, res) => {
  try {
    const { bookingId, proofUrl } = req.body;

    if (!bookingId) {
      return res.status(400).json({ success: false, message: "bookingId wajib diisi" });
    }

    const booking = await prisma.booking.findUnique({
      where: { id: parseInt(bookingId) },
      include: { payment: true },
    });

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking tidak ditemukan" });
    }

    if (booking.payment) {
      return res.status(400).json({ success: false, message: "Pembayaran sudah ada" });
    }

    const payment = await prisma.payment.create({
      data: {
        bookingId: booking.id,
        method: "OFFLINE",
        amount: booking.totalPrice,
        status: "SUCCESS",
        proofUrl: proofUrl || null,
        paidAt: new Date(),
        verifiedBy: req.user.id,
      },
    });

    await prisma.booking.update({
      where: { id: booking.id },
      data: { status: "PAID" },
    });

    res.status(201).json({
      success: true,
      message: "Pembayaran manual berhasil dicatat",
      data: payment,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Terjadi kesalahan server" });
  }
};

// GET /api/payments/:bookingId - Cek status pembayaran
exports.getPaymentStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const payment = await prisma.payment.findUnique({
      where: { bookingId: parseInt(bookingId) },
      include: {
        booking: {
          select: { code: true, totalPrice: true, status: true },
        },
      },
    });

    if (!payment) {
      return res.status(404).json({ success: false, message: "Payment tidak ditemukan" });
    }

    res.json({ success: true, data: payment });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Terjadi kesalahan server" });
  }
};
=======
const service = require("./payment.service");
const midtrans = require("./midtrans");
const { sukses, tangani } = require("../../utils/respon");

// GET /api/payments/:code  status terbaru, sekaligus mengecek ke Midtrans
exports.lihat = tangani(async (req, res) =>
  sukses(res, await service.lihat(req.params.code, req.user.id)),
);

// POST /api/payments/:code  token untuk membuka popup Midtrans
exports.mulai = tangani(async (req, res) =>
  sukses(res, await service.mulaiBayar(req.params.code, req.user.id), 201),
);

// POST /api/payments/webhook  dipanggil Midtrans, bukan browser.
// Isinya hanya dipakai sebagai pemberitahuan, statusnya tetap ditanyakan ke Midtrans
exports.webhook = tangani(async (req, res) => {
  if (!midtrans.tandaTanganSah(req.body))
    return res
      .status(403)
      .json({ success: false, message: "Tanda tangan tidak sah" });
  await service.sinkronkan(req.body.order_id);
  sukses(res, null);
});
>>>>>>> origin/develop
