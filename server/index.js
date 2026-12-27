require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "Server jalan!" });
});

app.use("/api/auth", require("./src/modules/auth/auth.routes"));
app.use("/api/bookings", require("./src/modules/booking/booking.routes"));
app.use("/api/payments", require("./src/modules/payment/payment.routes"));
app.use("/api/chatbot", require("./src/modules/chatbot/chatbot.routes"));
app.use("/api", require("./src/modules/checkin/checkin.routes"));
app.use("/api", require("./src/modules/refund/refund.routes"));
app.use("/api", require("./src/modules/laporan/laporan.routes"));
app.use("/api", require("./src/modules/schedule/schedule.routes"));

app.listen(3000, () => {
  console.log("Server jalan di http://localhost:3000");
  require("./src/jobs/expireBookings").mulaiJobHangus();
});
