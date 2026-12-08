# Payment Module - Implementation Checklist

## ✅ Done
- [x] Midtrans service (src/services/midtransService.js)
- [x] Payment controller (src/modules/payment/payment.controller.js)
- [x] Payment routes (src/modules/payment/payment.routes.js)
- [x] Update index.js - register payment routes
- [x] Update .env & .env.example - Midtrans credentials
- [x] API documentation (PAYMENT_API.md)
- [x] Postman collection (KapalKu-Payment.postman_collection.json)
- [x] Seed data for testing (prisma/seed-payment.js)

## 🔲 TODO - Sebelum Testing

### 1. Install dependencies & setup database
```bash
cd server
npm install
npx prisma migrate dev --name add_payment_fields
npx prisma db seed
node prisma/seed-payment.js
```

### 2. Jalankan server
```bash
npm run dev
```

### 3. Test di Postman
- Import file: `KapalKu-Payment.postman_collection.json`
- Test endpoint create payment
- Buka redirectUrl di browser untuk bayar via Midtrans simulator
- Test manual payment (admin only)

### 4. Midtrans Webhook Testing
**Option A: Local Testing dengan ngrok**
```bash
# Install ngrok (download dari ngrok.com)
ngrok http 3000

# Copy URL ngrok, set di Midtrans Dashboard:
# Settings > Configuration > Payment Notification URL
# https://xxxx-xx-xx-xx.ngrok.io/api/payments/webhook
```

**Option B: Deploy ke server publik**
- Deploy backend ke VPS/Cloud
- Set webhook URL di Midtrans Dashboard

### 5. Testing Flow
1. Login user → dapat token
2. Create payment → dapat snapToken & redirectUrl
3. Buka redirectUrl → bayar dengan:
   - Card: 4811 1111 1111 1114, CVV: 123, Exp: 01/25
   - Atau QRIS simulator
4. Midtrans kirim webhook → status jadi SUCCESS
5. Check payment status → verify update

## 🔲 TODO - Next Sprint

### Schema Update (koordinasi dengan tim)
Tambah field di model Payment:
```prisma
orderId         String?  @unique
snapToken       String?
transactionId   String?
paymentType     String?
midtransResponse String? @db.Text
createdAt       DateTime @default(now())
updatedAt       DateTime @updatedAt
```

Migration:
```bash
npx prisma migrate dev --name add_midtrans_fields
```

### Integration dengan QR Generator (Person 4)
Setelah payment SUCCESS, trigger QR generation:
```javascript
// Di payment.controller.js handleWebhook
if (newStatus === "SUCCESS") {
  // TODO: Call QR service
  await qrService.generateQR(booking.id);
}
```

### Testing dengan tim
- Koordinasi webhook URL
- Test flow end-to-end
- Load testing dengan multiple concurrent payments

---

## Git Commit Message

```
feat: implement payment module with Midtrans integration (FR-04 & FR-05)

Menambahkan:
- Midtrans Snap API integration untuk payment online (QRIS, VA, GoPay, dll)
- Payment controller dengan 4 endpoints:
  * POST /api/payments/create - generate payment link
  * POST /api/payments/webhook - handle Midtrans notification
  * POST /api/payments/manual - admin catat pembayaran offline (FR-05)
  * GET /api/payments/:bookingId - cek status pembayaran
- Webhook signature verification untuk security
- Status mapping Midtrans ke internal status
- API documentation & Postman collection
- Seed data untuk testing

Tech stack:
- Native fetch (no SDK) untuk Midtrans API
- Crypto untuk signature verification
- Prisma untuk database operations

Ref: Person 3 - Pembayaran (Online & Offline)
```

---

## Notes

**ponytail**: Schema Payment belum di-update untuk field Midtrans tambahan (orderId, snapToken, dll) karena:
1. Menghindari conflict dengan migration tim lain
2. Field existing (proofUrl) dipakai temporary untuk redirectUrl
3. Fungsionalitas tetap jalan dengan schema sekarang

**Upgrade path**: Koordinasi dengan tim untuk migration schema, lalu update controller untuk simpan semua field Midtrans response.

---

## Contact & Support

Kalau ada error atau butuh bantuan:
1. Check error di console server
2. Verify .env sudah benar
3. Test Midtrans credentials di dashboard
4. Review PAYMENT_API.md untuk endpoint documentation
