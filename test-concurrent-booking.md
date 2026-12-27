# Test Konkurensi Booking

## Setup

1. **Start MySQL** (XAMPP/WAMP/standalone)
2. **Reset database**:
   ```bash
   cd server
   npx prisma migrate reset --force
   ```
3. **Start server**:
   ```bash
   npm run dev
   ```

## Test 1: Dua Request Bersamaan - Kuota Habis

**Goal**: Pastikan hanya 1 booking sukses saat kuota tinggal 1 kursi.

### Persiapan

1. Login sebagai user test:
   ```http
   POST http://localhost:3000/api/auth/login
   Content-Type: application/json

   {
     "email": "test@kapalku.com",
     "password": "test123"
   }
   ```
   Simpan token dari response.

2. Cari jadwal dengan availableSeats sedikit:
   ```http
   GET http://localhost:3000/api/schedules
   ```
   Pilih jadwal, catat `id` dan `availableSeats`.

3. Kurangi kuota manual (via MySQL):
   ```sql
   UPDATE Schedule SET availableSeats = 1 WHERE id = <schedule_id>;
   ```

### Eksekusi Concurrent Test

**Method 1: Postman Collection Runner dengan Pre-request Script**

1. Buat Collection baru: "Concurrent Booking Test"
2. Buat request: "Book Passenger"
   ```http
   POST http://localhost:3000/api/bookings/passenger
   Authorization: Bearer {{token}}
   Content-Type: application/json

   {
     "scheduleId": 1,
     "passengers": [
       {
         "name": "Penumpang Test",
         "gender": "LAKI_LAKI",
         "age": 30,
         "seatNumber": "A1"
       }
     ]
   }
   ```

3. Buat 2 instance request dengan seatNumber berbeda:
   - Request A: seatNumber "A1"
   - Request B: seatNumber "A2"

4. Run Collection dengan **Iterations = 2** dan **Delay = 0ms**

**Method 2: Postman Pre-request Script (Automated)**

```javascript
// Pre-request Script di Collection level
const scheduleId = pm.environment.get("scheduleId");
const token = pm.environment.get("token");

// Generate unique seat
const seats = ["A1", "A2", "B1", "B2", "C1", "C2"];
const randomSeat = seats[Math.floor(Math.random() * seats.length)];

pm.environment.set("seatNumber", randomSeat);
```

**Method 3: Node.js Script (Paling Akurat)**

Buat file `test-concurrent.js`:

```javascript
const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';
const TOKEN = 'YOUR_TOKEN_HERE';
const SCHEDULE_ID = 1; // ganti dengan ID jadwal yang availableSeats = 1

async function bookSeat(seatNumber) {
  try {
    const response = await axios.post(
      `${BASE_URL}/bookings/passenger`,
      {
        scheduleId: SCHEDULE_ID,
        passengers: [
          {
            name: `Test ${seatNumber}`,
            gender: 'LAKI_LAKI',
            age: 30,
            seatNumber: seatNumber
          }
        ]
      },
      {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
          'Content-Type': 'application/json'
        }
      }
    );
    console.log(`✅ ${seatNumber} SUCCESS:`, response.data.data.code);
    return { success: true, seat: seatNumber, code: response.data.data.code };
  } catch (error) {
    console.log(`❌ ${seatNumber} FAILED:`, error.response?.data?.message || error.message);
    return { success: false, seat: seatNumber, error: error.response?.data?.message };
  }
}

async function testConcurrent() {
  console.log('🚀 Starting concurrent booking test...\n');
  
  // Run 2 requests simultaneously
  const results = await Promise.all([
    bookSeat('A1'),
    bookSeat('A2')
  ]);
  
  console.log('\n📊 Results:');
  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  
  console.log(`✅ Successful: ${successful}`);
  console.log(`❌ Failed: ${failed}`);
  
  if (successful === 1 && failed === 1) {
    console.log('\n✨ TEST PASSED: Exactly 1 booking succeeded, transaction working correctly!');
  } else {
    console.log('\n⚠️ TEST FAILED: Expected 1 success, 1 failure');
  }
}

testConcurrent();
```

Run:
```bash
node test-concurrent.js
```

## Expected Result

✅ **PASS**: 
- Request 1: `201 Created` dengan booking code
- Request 2: `409 Conflict` dengan pesan "Kuota tidak cukup" atau "Kursi baru saja diambil"

❌ **FAIL**:
- Kedua request sukses (race condition, kuota double-booked)
- Kedua request gagal (deadlock)

## Test 2: Race Condition Kursi Sama

**Setup**: 2 user berbeda booking kursi A1 bersamaan, availableSeats > 1

**Expected**: 1 sukses, 1 gagal dengan pesan "Kursi A1 baru saja diambil"

## Test 3: Stress Test

Jalankan 10 concurrent requests untuk 5 kursi tersisa:
- 5 sukses
- 5 gagal dengan 409 Conflict

## Verification Query

Cek database setelah test:

```sql
-- Total booking untuk jadwal
SELECT COUNT(*) FROM Booking WHERE scheduleId = 1 AND status != 'CANCELLED';

-- Kursi yang terpakai
SELECT p.seatNumber, b.code, b.status 
FROM Passenger p 
JOIN Booking b ON p.bookingId = b.id 
WHERE b.scheduleId = 1;

-- Kuota tersisa
SELECT availableSeats FROM Schedule WHERE id = 1;
```

## Notes

- Transaction menggunakan `ReadCommitted` isolation level
- Auto-retry 2x untuk P2002 (duplicate key) dan P2034 (transaction conflict)
- `updateMany` dengan WHERE clause memastikan atomic decrement
- Row-level lock pada Schedule mencegah race condition
