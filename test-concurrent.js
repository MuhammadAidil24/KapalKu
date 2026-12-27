// Test concurrent booking
// Usage: node test-concurrent.js

const http = require('http');

// CONFIG - ganti sesuai kebutuhan
const TOKEN = 'YOUR_TOKEN_HERE'; // dari login response
const SCHEDULE_ID = 1; // jadwal yang mau dites
const BASE_URL = 'localhost';
const PORT = 3000;

function bookSeat(seatNumber) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({
      scheduleId: SCHEDULE_ID,
      passengers: [
        {
          name: `Test ${seatNumber}`,
          gender: 'LAKI_LAKI',
          age: 30,
          seatNumber: seatNumber
        }
      ]
    });

    const options = {
      hostname: BASE_URL,
      port: PORT,
      path: '/api/bookings/passenger',
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${TOKEN}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({ 
            status: res.statusCode, 
            seat: seatNumber, 
            data: json 
          });
        } catch {
          resolve({ 
            status: res.statusCode, 
            seat: seatNumber, 
            data: data 
          });
        }
      });
    });

    req.on('error', (err) => reject({ seat: seatNumber, error: err.message }));
    req.write(payload);
    req.end();
  });
}

async function login() {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({
      email: 'test@kapalku.com',
      password: 'test123'
    });

    const options = {
      hostname: BASE_URL,
      port: PORT,
      path: '/api/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload)
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (json.data?.token) {
            resolve(json.data.token);
          } else {
            reject('Token tidak ditemukan dalam response');
          }
        } catch (err) {
          reject(`Parse error: ${err.message}`);
        }
      });
    });

    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

async function main() {
  console.log('🔐 Login...');
  
  let token;
  try {
    token = await login();
    console.log('✅ Login sukses\n');
  } catch (err) {
    console.error('❌ Login gagal:', err);
    process.exit(1);
  }

  // Update token jika auto-login sukses
  const TOKEN_TO_USE = TOKEN === 'YOUR_TOKEN_HERE' ? token : TOKEN;

  console.log('🚀 Starting concurrent booking test...');
  console.log(`📋 Schedule ID: ${SCHEDULE_ID}`);
  console.log(`🎫 Testing seats: A1, A2\n`);

  const start = Date.now();
  
  // Run 2 requests simultaneously
  const results = await Promise.all([
    bookSeat('A1').catch(err => err),
    bookSeat('A2').catch(err => err)
  ]);

  const elapsed = Date.now() - start;

  console.log('📊 Results:\n');
  results.forEach((result, i) => {
    if (result.error) {
      console.log(`❌ Request ${i + 1} (${result.seat}): ERROR - ${result.error}`);
    } else if (result.status === 201) {
      console.log(`✅ Request ${i + 1} (${result.seat}): SUCCESS (${result.status})`);
      console.log(`   Code: ${result.data?.data?.code}`);
    } else {
      console.log(`❌ Request ${i + 1} (${result.seat}): FAILED (${result.status})`);
      console.log(`   Message: ${result.data?.message || JSON.stringify(result.data)}`);
    }
  });

  const successful = results.filter(r => r.status === 201).length;
  const failed = results.filter(r => r.status !== 201).length;

  console.log(`\n⏱️  Time: ${elapsed}ms`);
  console.log(`✅ Successful: ${successful}`);
  console.log(`❌ Failed: ${failed}`);

  if (successful === 1 && failed === 1) {
    console.log('\n🎉 TEST PASSED: Transaction working correctly!');
    console.log('   Only 1 booking succeeded, kuota properly locked.');
    process.exit(0);
  } else if (successful === 2) {
    console.log('\n⚠️  TEST FAILED: Race condition detected!');
    console.log('   Both bookings succeeded - double booking occurred.');
    process.exit(1);
  } else {
    console.log('\n⚠️  TEST UNCLEAR: Check results above');
    process.exit(1);
  }
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
