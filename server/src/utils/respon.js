const { BookingError } = require("../modules/booking/booking.service");

exports.sukses = (res, data, code = 200) =>
  res.status(code).json({ success: true, data });

// Pembungkus handler: BookingError tampil apa adanya, error lain disembunyikan
exports.tangani = (fn) => async (req, res) => {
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
