# Person 2 - Booking Penumpang, Barang & Refund

## Implementasi Selesai ✓

### Backend (Express.js + Prisma)

**Files Created:**
1. `server/src/modules/booking/booking.service.js` - Database operations dengan Prisma transaction
2. `server/src/modules/booking/booking.controller.js` - Request/response handler dengan validasi
3. `server/src/modules/booking/booking.routes.js` - Route definitions dengan auth middleware
4. `server/src/jobs/expireBookings.js` - Auto-expire job (run setiap 1 menit)
5. `server/index.js` - Updated untuk tambah booking routes dan start job

**API Endpoints:**
- `POST /api/bookings/passenger` - Booking penumpang (auth required)
- `POST /api/bookings/cargo` - Booking barang (auth required)
- `GET /api/bookings/me` - List booking user (auth required)
- `GET /api/bookings/:code` - Detail booking by code (auth required)
- `GET /api/bookings/:code/cancel` - Batalkan booking dengan refund (auth required)

**Key Features:**
- ✓ Transaction untuk prevent race condition (concurrent booking)
- ✓ Quota validation (penumpang: Ekonomi/VIP, barang: cargoCapacityKg)
- ✓ Booking code generation: PX-YYYYMMDD-XXXXX (penumpang), CG-YYYYMMDD-XXXXX (barang)
- ✓ Auto-expire PENDING booking setelah 2 menit
- ✓ Refund tiered: >24h=100%, 12-24h=50%, <12h=tidak bisa refund
- ✓ Volumetric weight calculation untuk cargo: max(actual, volumetrik)
- ✓ Price: cargo flat rate 5000/kg

### Frontend (Vue 3 + Pinia)

**Files Created:**
1. `client/src/services/api.js` - Axios wrapper dengan interceptor untuk token
2. `client/src/stores/booking.js` - Pinia store untuk booking state management
3. `client/src/views/booking/BookingPassengerView.vue` - Form booking penumpang
4. `client/src/views/booking/BookingCargoView.vue` - Form booking barang dengan volumetric preview
5. `client/src/views/booking/BookingHistoryView.vue` - List & cancel booking
6. `client/src/router/index.js` - Updated routes dengan scheduleId param

**Routes:**
- `/booking/penumpang/:scheduleId` - Booking penumpang
- `/booking/barang/:scheduleId` - Booking barang
- `/riwayat` - Riwayat booking

**UI Features:**
- ✓ Pilih kelas kursi (Ekonomi/VIP) dengan display quota & harga
- ✓ Dynamic form tambah/hapus penumpang atau cargo item
- ✓ Real-time volumetric calculation untuk cargo (p×l×t/5000)
- ✓ Total price preview
- ✓ Booking history dengan status badge
- ✓ Action buttons: Bayar, Lihat Tiket, Batalkan (conditional)

## Testing Manual

### 1. Start Server
```bash
cd server
node index.js
```
Server jalan di http://localhost:3000
Job auto-expire akan log: "[Job] Auto-expire booking job started"

### 2. Start Client
```bash
cd client
npm run dev
```
Client jalan di http://localhost:5173

### 3. Test Flow

**A. Register/Login:**
- Buka http://localhost:5173/register
- Daftar user baru atau login

**B. Booking Penumpang:**
- Akses `/booking/penumpang/1` (scheduleId=1, sesuaikan dengan data seed)
- Pilih kelas Ekonomi/VIP
- Tambah data penumpang (nama, umur, KTP)
- Submit → redirect ke `/pembayaran/:code`

**C. Booking Barang:**
- Akses `/booking/barang/1`
- Tambah data barang (deskripsi, berat, dimensi)
- Lihat perhitungan volumetrik real-time
- Submit → redirect ke `/pembayaran/:code`

**D. Riwayat & Cancel:**
- Akses `/riwayat`
- Lihat list booking dengan status
- Klik "Batalkan" untuk test refund (hanya jika status PENDING/PAID dan >12h dari keberangkatan)

**E. Test Concurrency:**
- Buka 2 browser berbeda
- Login dengan 2 user berbeda
- Booking schedule yang sama, kelas sama, sampai quota habis
- Salah satu akan error "Kuota tidak cukup" (transaction berfungsi)

**F. Test Auto-Expire:**
- Buat booking PENDING
- Tunggu 2 menit
- Check console server, akan log: "[Job] Expired 1 booking(s)"
- Refresh /riwayat, status berubah jadi EXPIRED

## API Testing dengan Postman/Thunder

### 1. Login
```
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```
Copy `token` dari response.

### 2. Booking Penumpang
```
POST http://localhost:3000/api/bookings/passenger
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "scheduleId": 1,
  "seatClass": "Ekonomi",
  "passengers": [
    {
      "name": "John Doe",
      "idNumber": "3201234567890123",
      "age": 25
    }
  ]
}
```

### 3. Booking Barang
```
POST http://localhost:3000/api/bookings/cargo
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "scheduleId": 1,
  "cargoItems": [
    {
      "description": "Elektronik",
      "weightKg": 10,
      "lengthCm": 50,
      "widthCm": 40,
      "heightCm": 30
    }
  ]
}
```

### 4. List Booking
```
GET http://localhost:3000/api/bookings/me
Authorization: Bearer YOUR_TOKEN
```

### 5. Cancel Booking
```
GET http://localhost:3000/api/bookings/PX-20261026-ABCDE/cancel
Authorization: Bearer YOUR_TOKEN
```

## Integrasi dengan Modul Lain

### Person 1 (Jadwal):
- Frontend butuh API `GET /api/schedules/:id` untuk fetch detail jadwal
- SearchScheduleView harus punya tombol "Pesan" yang route ke `/booking/penumpang/:scheduleId` atau `/booking/barang/:scheduleId`

### Person 3 (Payment):
- Payment module akan fetch booking via `GET /api/bookings/:code`
- Setelah payment SUCCESS, update `booking.status = 'PAID'`
- Payment perlu update `payment` table yang sudah ada di schema

### Person 4 (QR):
- QR generation butuh booking code format PX-*/CG-*
- Setelah check-in, update `booking.status = 'CHECKED_IN'`

### Person 5 (Frontend Admin):
- Admin bisa list semua bookings (butuh endpoint baru `GET /api/admin/bookings`)
- Refund table/UI untuk tampilkan history refund

## Notes
- Booking code exclude O/0/I/1 untuk avoid confusion
- Transaction Prisma ensure no double booking
- Volumetric divisor 5000 hardcoded (ponytail comment untuk future enhancement)
- Auto-expire job lightweight, run setiap 60 detik
- Frontend assume schedule API dari Person 1 dengan structure: `{ ship, route: { origin, destination }, departureTime, etc }`
