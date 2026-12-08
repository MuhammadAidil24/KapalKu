const prisma = require("../config/prisma");

// Auto-expire booking yang PENDING dan sudah lewat expiredAt
async function expireBookings() {
  try {
    const result = await prisma.booking.updateMany({
      where: {
        status: "PENDING",
        expiredAt: {
          lt: new Date(),
        },
      },
      data: {
        status: "EXPIRED",
      },
    });

    if (result.count > 0) {
      console.log(`[Job] Expired ${result.count} booking(s)`);
    }
  } catch (err) {
    console.error("[Job] Error expiring bookings:", err);
  }
}

// Run every 1 minute
function startExpireJob() {
  console.log("[Job] Auto-expire booking job started");
  setInterval(expireBookings, 60000); // 60 seconds
  expireBookings(); // Run immediately on start
}

module.exports = { startExpireJob };
