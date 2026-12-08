# Payment Module - KapalKu

## Setup

1. Install dependencies:
```bash
cd server
npm install
```

2. File `.env` sudah dibuat dengan Midtrans Sandbox credentials

3. Jalankan server:
```bash
npm run dev
```

## Endpoints

### 1. Create Payment (ONLINE via Midtrans)
**POST** `/api/payments/create`

Headers:
```
Authorization: Bearer <token>
Content-Type: application/json
```

Body:
```json
{
  "bookingId": 1
}
```

Response:
```json
{
  "success": true,
  "message": "Payment link berhasil dibuat",
  "data": {
    "paymentId": 1,
    "orderId": "ORDER-BOOK123-1698123456789",
    "snapToken": "abc123xyz",
    "redirectUrl": "https://app.sandbox.midtrans.com/snap/v2/..."
  }
}
```

**Testing:**
- Login dulu untuk dapat token: `POST /api/auth/login`
- Gunakan token di header Authorization
- redirectUrl bisa dibuka di browser untuk bayar dengan Midtrans simulator

---

### 2. Webhook (Midtrans notification)
**POST** `/api/payments/webhook`

Body (dari Midtrans):
```json
{
  "order_id": "ORDER-BOOK123-1698123456789",
  "status_code": "200",
  "gross_amount": "50000",
  "signature_key": "...",
  "transaction_status": "settlement",
  "fraud_status": "accept"
}
```

**Testing:**
- Webhook ini dipanggil otomatis oleh Midtrans setelah user bayar
- Untuk testing manual, bisa pakai Postman simulator
- Atau tunggu notifikasi dari Midtrans sandbox setelah bayar

---

### 3. Manual Payment (Admin only - FR-05)
**POST** `/api/payments/manual`

Headers:
```
Authorization: Bearer <admin-token>
Content-Type: application/json
```

Body:
```json
{
  "bookingId": 2,
  "proofUrl": "https://example.com/bukti-transfer.jpg"
}
```

Response:
```json
{
  "success": true,
  "message": "Pembayaran manual berhasil dicatat",
  "data": {
    "id": 2,
    "bookingId": 2,
    "method": "OFFLINE",
    "amount": 75000,
    "status": "SUCCESS",
    "paidAt": "2026-10-23T15:46:29.995Z"
  }
}
```

**Testing:**
- Login sebagai ADMIN: `admin@kapalku.com / admin123`
- Endpoint ini untuk admin catat pembayaran offline (tunai/transfer manual)

---

### 4. Check Payment Status
**GET** `/api/payments/:bookingId`

Headers:
```
Authorization: Bearer <token>
```

Response:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "bookingId": 1,
    "method": "ONLINE",
    "amount": 50000,
    "status": "SUCCESS",
    "paidAt": "2026-10-23T15:46:29.995Z",
    "booking": {
      "code": "BOOK123",
      "totalPrice": 50000,
      "status": "PAID"
    }
  }
}
```

---

## Flow Testing di Postman

### Flow 1: Payment Online (Midtrans)
1. **Login User**
   - POST `/api/auth/login`
   - Body: `{"email": "user@example.com", "password": "password123"}`
   - Simpan token dari response

2. **Create Payment**
   - POST `/api/payments/create`
   - Header: `Authorization: Bearer <token>`
   - Body: `{"bookingId": 1}`
   - Buka `redirectUrl` di browser

3. **Bayar di Midtrans Simulator**
   - Pilih metode payment (QRIS/VA/GoPay)
   - Midtrans auto kirim webhook ke server

4. **Check Status**
   - GET `/api/payments/1`
   - Status berubah jadi SUCCESS

### Flow 2: Payment Manual (Admin)
1. **Login Admin**
   - POST `/api/auth/login`
   - Body: `{"email": "admin@kapalku.com", "password": "admin123"}`

2. **Catat Pembayaran Manual**
   - POST `/api/payments/manual`
   - Header: `Authorization: Bearer <admin-token>`
   - Body: `{"bookingId": 2, "proofUrl": "https://example.com/bukti.jpg"}`

3. **Status Langsung SUCCESS**
   - Booking status otomatis jadi PAID

---

## Midtrans Sandbox Testing

### Card Numbers untuk Testing:
- **Success**: `4811 1111 1111 1114`
- **Failed**: `4911 1111 1111 1113`
- **CVV**: `123`
- **Exp**: `01/25`

### BCA Virtual Account:
- Nomor VA akan muncul setelah create payment
- Bayar di simulator Midtrans

### QRIS:
- Scan QR code di simulator
- Auto settlement dalam beberapa detik

---

## Notes

- **ponytail**: Schema Payment belum di-update untuk field Midtrans tambahan (orderId, snapToken, dll). 
  Saat ini pakai field `proofUrl` untuk simpan redirectUrl temporary.
  Update schema when: Tim koordinasi migration bersama.

- Webhook signature verification implemented untuk security
- Status mapping: settlement/capture → SUCCESS, pending → PENDING, deny/expire/cancel → FAILED

---

## Next: Integration dengan QR Generator (Person 4)

Setelah payment SUCCESS, trigger Person 4 untuk generate QR token:
```javascript
// Di handleWebhook, setelah update status SUCCESS
if (newStatus === "SUCCESS") {
  // TODO: Call QR generation service
  // await qrService.generateQR(booking.id);
}
```
