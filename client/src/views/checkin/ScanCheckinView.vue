<script setup>
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode'
import AppFooter from '@/components/AppFooter.vue'
import AppHeader from '@/components/AppHeader.vue'
import { checkInTicket, inspectTicket } from '@/services/ticketService'
import { angka, hariLengkap, jam, kunciTanggal } from '@/utils/format'
import { sebutanTempat } from '@/utils/pesanan'

const opsiQr = { formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE], verbose: false }

/* ---------- 1. Kamera ---------- */
const kamera = ref('MATI') // MATI | MEMBUKA | NYALA
const error = ref('')
let pemindai

async function nyalakan() {
  if (kamera.value !== 'MATI') return
  bersihkan()
  kamera.value = 'MEMBUKA'
  await nextTick()
  const baru = new Html5Qrcode('kotak-kamera', opsiQr)
  try {
    await baru.start(
      { facingMode: 'environment' }, // HP memakai kamera belakang
      {
        fps: 10,
        qrbox: (lebar, tinggi) => {
          const sisi = Math.max(50, Math.floor(Math.min(lebar, tinggi) * 0.7))
          return { width: sisi, height: sisi }
        },
      },
      (isi) => terbaca(isi),
      () => {}, // dipanggil terus selama belum ada QR di depan kamera
    )
    // Petugas keburu pindah halaman saat izin kamera masih ditanyakan
    if (ditutup) return baru.stop()
    pemindai = baru
    kamera.value = 'NYALA'
  } catch {
    kamera.value = 'MATI'
    error.value =
      'Kamera tidak bisa dibuka. Izinkan akses kamera di browser, atau pakai gambar QR dan kode booking.'
  }
}

async function matikan() {
  const p = pemindai
  pemindai = undefined
  if (p) await p.stop().catch(() => {})
  kamera.value = 'MATI'
}

let ditutup = false
onBeforeUnmount(() => {
  ditutup = true
  matikan()
})

async function terbaca(isi) {
  if (!pemindai) return // kamera bisa membaca QR yang sama beberapa kali
  await matikan()
  periksa({ token: isi })
}

/* ---------- 2. Cara lain: gambar QR atau ketik kode ---------- */
async function bacaGambar(e) {
  const berkas = e.target.files[0]
  e.target.value = '' // supaya gambar yang sama bisa dipilih lagi
  if (!berkas) return
  await matikan()
  bersihkan()
  try {
    const hasilScan = await new Html5Qrcode('kotak-gambar', opsiQr).scanFileV2(berkas, false)
    await periksa({ token: hasilScan.decodedText })
  } catch {
    error.value = 'Tidak ada kode QR yang terbaca di gambar ini.'
  }
}

const kodeKetik = ref('')
async function cariKode() {
  await matikan()
  periksa({ code: kodeKetik.value })
}

/* ---------- 3. Periksa dan pakai tiket ---------- */
const tiket = ref(null)
const memproses = ref(false)
const berhasil = ref(false)
const hasil = ref(null) // kotak hasil, digulir ke sini di HP
let kunciAktif

function bersihkan() {
  tiket.value = null
  berhasil.value = false
  error.value = ''
}

async function jalankan(permintaan) {
  memproses.value = true
  error.value = ''
  try {
    tiket.value = (await permintaan()).data.data
    return true
  } catch (err) {
    error.value = err.response?.data?.message || 'Tidak bisa terhubung ke server'
    return false
  } finally {
    memproses.value = false
    await nextTick()
    hasil.value?.scrollIntoView({ block: 'nearest' })
  }
}

async function periksa(kunci) {
  bersihkan()
  kunciAktif = kunci
  await jalankan(() => inspectTicket(kunci))
}

async function izinkanNaik() {
  if (memproses.value) return
  if (await jalankan(() => checkInTicket(kunciAktif))) {
    berhasil.value = true
    kodeKetik.value = ''
  } else {
    tiket.value = null // misalnya baru saja dipakai di petugas lain
  }
}

function berikutnya() {
  bersihkan()
  nyalakan()
}

const jadwal = computed(() => tiket.value.schedule)
const bukanHariIni = computed(
  () => kunciTanggal(jadwal.value.departureAt) !== kunciTanggal(new Date()),
)
const keadaan = computed(() => {
  if (berhasil.value)
    return { ikon: 'check_circle', teks: 'Check-in berhasil, silakan naik', warna: 'hijau' }
  if (tiket.value.ditolak) return { ikon: 'block', teks: tiket.value.ditolak, warna: 'merah' }
  if (bukanHariIni.value)
    return { ikon: 'warning', teks: 'Tiket sah, tapi bukan untuk hari ini', warna: 'merah' }
  return { ikon: 'verified', teks: 'Tiket sah', warna: 'biru' }
})
</script>

<template>
  <div class="halaman-scan skala-layar flex min-h-screen flex-col bg-background text-on-surface">
    <AppHeader />

    <main class="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
      <h1 class="text-headline-lg text-primary">Scan Check-in</h1>
      <p class="mb-6 text-body-md text-on-surface-variant">
        Arahkan kamera ke kode QR di e-ticket, cocokkan nama dan jadwalnya, lalu izinkan naik.
      </p>

      <div class="grid items-start gap-6 lg:grid-cols-2">
        <section class="kartu flex flex-col gap-5 p-5 sm:p-6" aria-label="Pemindai">
          <div class="relative overflow-hidden rounded-xl bg-primary-container">
            <div id="kotak-kamera" class="min-h-72"></div>
            <div
              v-if="kamera !== 'NYALA'"
              class="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center text-on-primary"
            >
              <span class="besar material-symbols-outlined" aria-hidden="true"
                >qr_code_scanner</span
              >
              <button
                type="button"
                class="tombol"
                :disabled="kamera === 'MEMBUKA'"
                @click="nyalakan"
              >
                {{ kamera === 'MEMBUKA' ? 'Membuka kamera...' : 'Nyalakan Kamera' }}
              </button>
            </div>
          </div>
          <button v-if="kamera === 'NYALA'" type="button" class="tombol muda" @click="matikan">
            Matikan kamera
          </button>

          <label class="tombol muda unggah">
            <span class="material-symbols-outlined" aria-hidden="true">image_search</span>
            Pilih gambar QR
            <input type="file" accept="image/*" class="sr-only" @change="bacaGambar" />
          </label>
          <div id="kotak-gambar" class="hidden"></div>

          <form class="flex flex-col gap-1.5" @submit.prevent="cariKode">
            <label for="kodeBooking" class="text-label-lg text-primary"
              >QR tidak terbaca? Ketik kode booking</label
            >
            <div class="flex gap-3">
              <input
                id="kodeBooking"
                v-model="kodeKetik"
                required
                autocomplete="off"
                placeholder="PX-20270110-7KQ2M"
                class="kolom"
              />
              <button type="submit" class="tombol shrink-0" :disabled="memproses">Cari</button>
            </div>
          </form>
        </section>

        <section
          ref="hasil"
          class="kartu flex min-h-72 scroll-mt-24 flex-col overflow-hidden"
          aria-label="Hasil"
          aria-live="polite"
        >
          <template v-if="tiket">
            <p class="keadaan" :class="keadaan.warna">
              <span class="material-symbols-outlined" aria-hidden="true">{{ keadaan.ikon }}</span>
              {{ keadaan.teks }}
            </p>
            <div class="flex flex-1 flex-col gap-5 p-5 sm:p-6">
              <div>
                <p class="text-body-md text-on-surface-variant">Kode booking {{ tiket.code }}</p>
                <h2 class="text-headline-md text-primary">
                  {{ jadwal.ship.name }}, {{ jadwal.route.origin.city }} ke
                  {{ jadwal.route.destination.city }}
                </h2>
                <p class="text-body-lg">
                  {{ hariLengkap(jadwal.departureAt) }} pukul {{ jam(jadwal.departureAt) }} WIB
                </p>
              </div>

              <ul class="flex flex-col gap-2">
                <li v-for="o in tiket.passengers" :key="`p${o.id}`" class="baris">
                  <span class="min-w-0">
                    <strong class="block text-label-lg break-words text-primary">{{
                      o.name
                    }}</strong>
                    <span class="text-body-sm text-on-surface-variant"
                      >{{ o.gender === 'PEREMPUAN' ? 'Perempuan' : 'Laki-laki' }},
                      {{ o.age }} tahun</span
                    >
                  </span>
                  <strong class="shrink-0 text-label-lg text-primary"
                    >{{ sebutanTempat(tiket) }} {{ o.seatNumber }}</strong
                  >
                </li>
                <li v-for="b in tiket.cargoItems" :key="`b${b.id}`" class="baris">
                  <strong class="min-w-0 text-label-lg break-words text-primary">{{
                    b.description
                  }}</strong>
                  <span class="shrink-0 text-label-lg">{{ angka(b.weightKg) }} kg</span>
                </li>
              </ul>

              <div class="mt-auto flex flex-col gap-3 sm:flex-row">
                <button
                  v-if="!tiket.ditolak && !berhasil"
                  type="button"
                  class="tombol flex-1"
                  :disabled="memproses"
                  @click="izinkanNaik"
                >
                  {{ memproses ? 'Memproses...' : 'Izinkan Naik' }}
                </button>
                <button type="button" class="tombol muda flex-1" @click="berikutnya">
                  Scan berikutnya
                </button>
              </div>
            </div>
          </template>

          <div
            v-else
            class="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center"
            :class="error && 'bg-error-container text-on-error-container'"
          >
            <span class="besar material-symbols-outlined" aria-hidden="true">{{
              error ? 'error' : 'confirmation_number'
            }}</span>
            <p v-if="error" class="text-headline-sm" role="alert">{{ error }}</p>
            <p v-else class="text-body-lg text-on-surface-variant">
              {{ memproses ? 'Memeriksa tiket...' : 'Isi tiket muncul di sini setelah discan.' }}
            </p>
            <button
              v-if="error && kamera === 'MATI'"
              type="button"
              class="tombol muda"
              @click="berikutnya"
            >
              Scan lagi
            </button>
          </div>
        </section>
      </div>
    </main>

    <AppFooter />
  </div>
</template>

<style scoped>
@reference '../../assets/main.css';

.halaman-scan {
  --container-6xl: 88rem;
}
.kartu {
  @apply rounded-xl bg-surface-container-lowest shadow-sm;
}
.besar {
  font-size: 3.5rem;
}
.baris {
  @apply flex items-center justify-between gap-4 rounded-lg bg-surface-container-low px-4 py-3;
}
.keadaan {
  @apply flex items-center gap-3 px-5 py-4 text-headline-sm sm:px-6;
}
.keadaan.hijau {
  @apply bg-tertiary-fixed text-on-tertiary-fixed;
}
.keadaan.merah {
  @apply bg-error-container text-on-error-container;
}
.keadaan.biru {
  @apply bg-secondary-fixed text-on-secondary-fixed;
}
.kolom {
  @apply w-full min-w-0 rounded-lg bg-surface-container-low px-4 py-3 text-body-lg text-on-surface uppercase ring-1 ring-transparent transition duration-200 placeholder:text-outline hover:ring-secondary-container focus:bg-surface-container-lowest focus:outline-2 focus:outline-secondary;
}
.tombol {
  @apply flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-secondary px-5 py-3 text-label-lg text-on-secondary transition duration-200 hover:bg-on-secondary-fixed-variant hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary active:scale-95 disabled:pointer-events-none disabled:opacity-50;
}
.tombol.muda {
  @apply bg-surface-container-high text-primary hover:bg-surface-container-highest hover:shadow-none;
}
.unggah:focus-within {
  @apply outline-2 outline-offset-2 outline-secondary;
}
</style>
