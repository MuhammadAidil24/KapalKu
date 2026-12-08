require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "Server jalan!" });
});

app.use("/api/auth", require("./src/modules/auth/auth.routes"));

app.use("/api/bookings", require("./src/modules/booking/booking.routes"));

app.use("/api/payments", require("./src/modules/payment/payment.routes"));


const { startExpireJob } = require("./src/jobs/expireBookings");

app.listen(3000, () => {
  console.log("Server jalan di http://localhost:3000");
  startExpireJob();
});
