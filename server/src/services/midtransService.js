const crypto = require("crypto");

const MIDTRANS_SERVER_KEY = process.env.MIDTRANS_SERVER_KEY;
const MIDTRANS_API_URL = process.env.MIDTRANS_IS_PRODUCTION === "true"
  ? "https://api.midtrans.com"
  : "https://api.sandbox.midtrans.com";

// Generate Snap token untuk payment page
exports.createSnapTransaction = async (orderData) => {
  const auth = Buffer.from(MIDTRANS_SERVER_KEY + ":").toString("base64");

  console.log("=== MIDTRANS REQUEST ===");
  console.log("URL:", `${MIDTRANS_API_URL}/snap/v1/transactions`);
  console.log("Body:", JSON.stringify(orderData, null, 2));

  const response = await fetch(`${MIDTRANS_API_URL}/snap/v1/transactions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${auth}`,
    },
    body: JSON.stringify(orderData),
  });

  const responseData = await response.json();
  console.log("=== MIDTRANS RESPONSE ===");
  console.log("Status:", response.status);
  console.log("Body:", JSON.stringify(responseData, null, 2));

  if (!response.ok) {
    console.error("=== MIDTRANS ERROR ===");
    console.error(responseData);
    throw new Error(JSON.stringify(responseData.error_messages || responseData));
  }

  return responseData;
};

// Verifikasi signature dari webhook Midtrans
exports.verifySignature = (orderId, statusCode, grossAmount, serverKey, signatureKey) => {
  const hash = crypto
    .createHash("sha512")
    .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
    .digest("hex");
  return hash === signatureKey;
};

// Map status Midtrans ke status internal
exports.mapStatus = (transactionStatus, fraudStatus) => {
  if (transactionStatus === "capture" || transactionStatus === "settlement") {
    return fraudStatus === "accept" ? "SUCCESS" : "PENDING";
  }
  if (transactionStatus === "pending") return "PENDING";
  if (["deny", "expire", "cancel"].includes(transactionStatus)) return "FAILED";
  return "PENDING";
};
