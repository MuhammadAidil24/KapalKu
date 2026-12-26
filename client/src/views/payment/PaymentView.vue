<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import AppFooter from '@/components/AppFooter.vue'
import AppHeader from '@/components/AppHeader.vue'
import { getPayment, startPayment } from '@/services/paymentService'
import { angka, hariLengkap, jam, rupiah } from '@/utils/format'
import { durasi, kelompok, sebutanTempat, sisaBayar } from '@/utils/pesanan'
import { muatSnap } from '@/utils/snap'

const kode = useRoute().params.bookingCode

/* ---------- 1. Ambil pesanan dan status bayarnya ---------- */
const pesanan = ref(null)
const memuat = ref(true)
const errorMuat = ref('')

async function muat() {
  memuat.value = true
  errorMuat.value = ''
  try {
    pesanan.value = (await getPayment(kode)).data.data
  } catch (err) {
    errorMuat.value =
      err.response?.status === 404
        ? 'Pesanan ini tidak ditemukan.'
        : 'Pesanan gagal dimuat. Pastikan server menyala, lalu coba lagi.'
  } finally {
    memuat.value = false
  }
}

/* ---------- 2. Hitung mundur dan cek status otomatis ---------- */
const sekarang = ref(Date.now())
const keadaan = computed(() => {
  if (['PAID', 'CHECKED_IN'].includes(pesanan.value.status)) return 'LUNAS'
  return kelompok(pesanan.value, sekarang.value) // MENUNGGU atau BATAL
})

// Status dicek tiap 5 detik, jadi pembayaran online maupun tunai di loket langsung terlihat
const mengecek = ref(false)
async function cekStatus() {
  if (mengecek.value) return
  mengecek.value = true
  try {
    pesanan.value = (await getPayment(kode)).data.data
  } catch {
    // Gagal sekali tidak apa-apa, nanti dicoba lagi
  } finally {
    mengecek.value = false
  }
}

let detak
let pengecek
onMounted(() => {
  muat()
  detak = setInterval(() => (sekarang.value = Date.now()), 1000)
  pengecek = setInterval(() => {
    const p = pesanan.value
    if (p?.status === 'PENDING' && !document.hidden) cekStatus()
  }, 5000)
})
onBeforeUnmount(() => {
  clearInterval(detak)
  clearInterval(pengecek)
  window.snap?.hide()
})

/* ---------- 3. Bayar lewat popup Midtrans ---------- */
const membuka = ref(false)
const errorBayar = ref('')

async function bayar() {
  if (membuka.value) return
  membuka.value = true
  errorBayar.value = ''
  try {
    const data = (await startPayment(kode)).data.data
    const snap = await muatSnap(data)
    // Hasil dari popup tidak langsung dipercaya, statusnya selalu ditanyakan ke server
    snap.pay(data.token, {
      onSuccess: cekStatus,
      onPending: cekStatus,
      onError: cekStatus,
      onClose: cekStatus,
    })
  } catch (err) {
    errorBayar.value =
      err.response?.data?.message ||
      (err.isAxiosError ? 'Tidak bisa terhubung ke server' : err.message)
    if (err.response?.status === 409) cekStatus()
  } finally {
    membuka.value = false
  }
}

/* ---------- 4. Isi kecil lainnya ---------- */
const hargaOrang = computed(() => pesanan.value.totalPrice / pesanan.value.passengers.length)
const tersalin = ref(false)
async function salinKode() {
  await navigator.clipboard.writeText(kode)
  tersalin.value = true
  setTimeout(() => (tersalin.value = false), 2000)
}

const langkah = computed(() => [
  'Pilih Jadwal',
  pesanan.value?.type === 'BARANG' ? 'Data Barang' : 'Data Penumpang',
  'Pembayaran',
])
const metode = [
  ['qr_code_scanner', 'QRIS', 'Pindai dengan aplikasi bank atau dompet digital'],
  ['account_balance', 'Virtual Account', 'Transfer lewat bank pilihanmu'],
  ['credit_card', 'Kartu', 'Kartu debit atau kredit'],
]
const caraBayar = [
  ['Pilih metode', 'Klik Bayar Sekarang, lalu pilih cara bayar.'],
  ['Selesaikan pembayaran', 'Ikuti petunjuk yang muncul sebelum waktunya habis.'],
  ['Pesanan lunas', 'Halaman ini berubah sendiri setelah pembayaran diterima.'],
]
</script>

<template>
  <div class="halaman-bayar skala-layar flex min-h-screen flex-col bg-background text-on-surface">
    <AppHeader />

    <main class="flex-1 pb-12">
      <section class="bg-surface-container-low py-6 shadow-sm">
        <div
          class="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-4 sm:px-6 md:flex-row md:items-center"
        >
          <h1 class="text-headline-lg text-primary">Selesaikan Pembayaran</h1>
          <ol
            class="flex items-center gap-2 self-start rounded-xl bg-surface-container-lowest p-2 shadow-sm"
          >
            <li
              v-for="(nama, i) in langkah"
              :key="nama"
              class="flex items-center gap-2 rounded-lg px-3 py-2 text-label-lg"
              :class="i === 2 ? 'bg-primary-container text-on-primary' : 'text-on-surface-variant'"
              :aria-current="i === 2 ? 'step' : undefined"
            >
              <span class="nomor">
                <span v-if="i < 2" class="material-symbols-outlined" aria-hidden="true">check</span>
                <template v-else>3</template>
              </span>
              <span :class="i < 2 && 'max-md:sr-only'">{{ nama }}</span>
            </li>
          </ol>
        </div>
      </section>

      <div class="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        <p
          v-if="memuat"
          class="py-20 text-center text-body-lg text-on-surface-variant"
          role="status"
        >
          Memuat pesanan...
        </p>

        <div v-else-if="errorMuat" class="kartu flex flex-col items-center gap-4 p-10 text-center">
          <h2 class="text-headline-sm text-primary">{{ errorMuat }}</h2>
          <div class="flex flex-wrap justify-center gap-3">
            <button type="button" class="tombol" @click="muat">Coba lagi</button>
            <router-link :to="{ name: 'booking-history' }" class="tombol muda"
              >Riwayat Pesanan</router-link
            >
          </div>
        </div>

        <template v-else>
          <!-- Batas waktu dan kode booking -->
          <section
            class="kartu mb-6 flex flex-col justify-between gap-4 p-5 md:flex-row md:items-center"
          >
            <div class="flex items-center gap-4">
              <span
                class="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg"
                :class="{
                  'bg-tertiary-fixed text-on-tertiary-fixed': keadaan === 'LUNAS',
                  'bg-error-container text-on-error-container': keadaan !== 'LUNAS',
                }"
                aria-hidden="true"
              >
                <span class="material-symbols-outlined">{{
                  { LUNAS: 'check_circle', MENUNGGU: 'timer' }[keadaan] || 'timer_off'
                }}</span>
              </span>
              <div>
                <p class="text-body-md text-on-surface-variant">
                  {{ pesanan.schedule.ship.name }}, {{ pesanan.schedule.route.origin.city }} ke
                  {{ pesanan.schedule.route.destination.city }}
                </p>
                <p v-if="keadaan === 'MENUNGGU'" class="text-headline-sm text-primary">
                  Selesaikan pembayaran dalam
                  <strong class="text-error tabular-nums">{{
                    sisaBayar(pesanan, sekarang)
                  }}</strong>
                </p>
                <p v-else class="text-headline-sm text-primary" role="status">
                  {{ keadaan === 'LUNAS' ? 'Pembayaran sudah diterima' : 'Pesanan tidak aktif' }}
                </p>
              </div>
            </div>
            <div
              class="flex items-center justify-between gap-4 rounded-lg bg-surface-container-low px-4 py-2.5"
            >
              <div class="min-w-0">
                <p class="text-label-md text-on-surface-variant">Kode booking</p>
                <p class="text-headline-sm break-all text-primary">{{ pesanan.code }}</p>
              </div>
              <button
                type="button"
                class="salin"
                :aria-label="tersalin ? 'Kode sudah disalin' : 'Salin kode booking'"
                @click="salinKode"
              >
                <span class="material-symbols-outlined" aria-hidden="true">{{
                  tersalin ? 'check' : 'content_copy'
                }}</span>
              </button>
            </div>
          </section>

          <div class="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
            <!-- Pembayaran -->
            <section v-if="keadaan === 'MENUNGGU'" class="kartu flex flex-col gap-6 p-5 sm:p-6">
              <div>
                <h2 class="text-headline-md text-primary">Metode Pembayaran</h2>
                <p class="text-body-md text-on-surface-variant">
                  Pembayaran diproses oleh Midtrans dan dicek otomatis, tanpa unggah bukti transfer.
                </p>
              </div>

              <p
                v-if="pesanan.sandbox"
                class="rounded-lg bg-secondary-fixed px-4 py-3 text-body-md text-on-secondary-fixed"
              >
                <strong>Mode latihan.</strong> Jangan membayar memakai aplikasi bank atau dompet
                digital asli. Gunakan simulator Midtrans.
              </p>

              <ul class="grid gap-3 sm:grid-cols-3">
                <li
                  v-for="[ikon, nama, ket] in metode"
                  :key="nama"
                  class="metode flex items-start gap-3 rounded-xl bg-surface-container-low p-4 sm:flex-col"
                >
                  <span class="material-symbols-outlined text-secondary" aria-hidden="true">{{
                    ikon
                  }}</span>
                  <span>
                    <strong class="block text-label-lg text-primary">{{ nama }}</strong>
                    <span class="text-body-sm text-on-surface-variant">{{ ket }}</span>
                  </span>
                </li>
              </ul>

              <div>
                <h3 class="mb-3 text-label-lg text-primary">Cara membayar</h3>
                <ol class="grid gap-4 sm:grid-cols-3">
                  <li v-for="([judul, isi], i) in caraBayar" :key="judul" class="flex gap-3">
                    <span class="nomor gelap">{{ i + 1 }}</span>
                    <span>
                      <strong class="block text-label-lg text-primary">{{ judul }}</strong>
                      <span class="text-body-sm text-on-surface-variant">{{ isi }}</span>
                    </span>
                  </li>
                </ol>
              </div>

              <p class="flex items-start gap-3 rounded-lg bg-surface-container-low px-4 py-3">
                <span class="material-symbols-outlined text-secondary" aria-hidden="true"
                  >storefront</span
                >
                <span class="text-body-md">
                  Mau bayar tunai? Tunjukkan kode booking <strong>{{ pesanan.code }}</strong> ke
                  petugas loket sebelum waktunya habis.
                </span>
              </p>
            </section>

            <!-- Hasil akhir -->
            <section v-else class="kartu flex flex-col items-center gap-4 p-8 text-center sm:p-12">
              <span
                class="hasil material-symbols-outlined"
                :class="keadaan === 'LUNAS' ? 'text-on-tertiary-container' : 'text-outline'"
                aria-hidden="true"
                >{{ keadaan === 'LUNAS' ? 'check_circle' : 'event_busy' }}</span
              >
              <h2 class="text-headline-md text-primary">
                {{
                  keadaan === 'LUNAS'
                    ? 'Pesananmu sudah lunas'
                    : pesanan.status === 'CANCELLED'
                      ? 'Pesanan ini sudah dibatalkan'
                      : 'Waktu pembayaran sudah habis'
                }}
              </h2>
              <p class="max-w-md text-body-md text-on-surface-variant">
                <template v-if="keadaan === 'LUNAS'">
                  Berangkat {{ hariLengkap(pesanan.schedule.departureAt) }} pukul
                  {{ jam(pesanan.schedule.departureAt) }} WIB. Pesanan ini bisa dilihat kapan saja
                  di Riwayat Pesanan.
                </template>
                <template v-else-if="pesanan.refunds.length">
                  Pengembalian dana {{ rupiah(pesanan.refunds.at(-1).amount) }} tercatat di Riwayat
                  Pesanan.
                </template>
                <template v-else>
                  Tempatnya sudah dilepas. Kamu bisa memesan lagi selama masih tersedia.
                </template>
              </p>
              <div class="flex flex-wrap justify-center gap-3">
                <router-link
                  v-if="keadaan === 'LUNAS'"
                  :to="{ name: 'ticket', params: { bookingCode: pesanan.code } }"
                  class="tombol"
                  >Lihat E-Ticket</router-link
                >
                <router-link
                  :to="{ name: 'booking-history' }"
                  class="tombol"
                  :class="keadaan === 'LUNAS' && 'muda'"
                  >Riwayat Pesanan</router-link
                >
                <router-link
                  v-if="keadaan !== 'LUNAS'"
                  :to="{ name: 'schedule-result' }"
                  class="tombol muda"
                  >Cari jadwal lain</router-link
                >
              </div>
            </section>

            <!-- Ringkasan -->
            <aside class="kartu flex flex-col gap-5 p-5 sm:p-6" aria-label="Ringkasan pesanan">
              <div class="flex items-center gap-4">
                <span
                  class="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-surface-container-low text-secondary"
                  aria-hidden="true"
                >
                  <span class="material-symbols-outlined">directions_boat</span>
                </span>
                <div>
                  <h2 class="text-headline-sm text-primary">{{ pesanan.schedule.ship.name }}</h2>
                  <p class="text-body-md text-on-surface-variant">
                    {{ hariLengkap(pesanan.schedule.departureAt) }}
                  </p>
                </div>
              </div>

              <div
                class="grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-xl bg-surface-container-low p-4"
              >
                <div>
                  <p class="text-headline-sm text-primary">
                    {{ jam(pesanan.schedule.departureAt) }}
                  </p>
                  <p class="text-body-sm text-on-surface-variant">
                    {{ pesanan.schedule.route.origin.name }}
                  </p>
                </div>
                <p class="text-center text-label-md text-secondary">
                  {{ durasi(pesanan.schedule) }}
                  <span class="material-symbols-outlined block" aria-hidden="true"
                    >arrow_forward</span
                  >
                </p>
                <div class="text-right">
                  <p class="text-headline-sm text-primary">{{ jam(pesanan.schedule.arrivalAt) }}</p>
                  <p class="text-body-sm text-on-surface-variant">
                    {{ pesanan.schedule.route.destination.name }}
                  </p>
                </div>
              </div>

              <ul class="flex flex-col gap-2 text-body-md">
                <li
                  v-for="o in pesanan.passengers"
                  :key="`p${o.id}`"
                  class="flex justify-between gap-4"
                >
                  <span class="min-w-0 break-words">
                    {{ o.name }}
                    <span class="block text-body-sm text-on-surface-variant"
                      >{{ sebutanTempat(pesanan) }} {{ o.seatNumber }}</span
                    >
                  </span>
                  <span class="shrink-0">{{ rupiah(hargaOrang) }}</span>
                </li>
                <li
                  v-for="b in pesanan.cargoItems"
                  :key="`b${b.id}`"
                  class="flex justify-between gap-4"
                >
                  <span class="min-w-0 break-words">
                    {{ b.description }}
                    <span class="block text-body-sm text-on-surface-variant"
                      >{{ angka(b.weightKg) }} kg</span
                    >
                  </span>
                  <span class="shrink-0">{{ rupiah(b.price) }}</span>
                </li>
              </ul>

              <p
                class="flex flex-wrap items-baseline justify-between gap-x-4 border-t border-outline-variant pt-4"
              >
                <span class="text-label-lg text-primary">Total</span>
                <strong class="text-headline-lg text-primary">{{
                  rupiah(pesanan.totalPrice)
                }}</strong>
              </p>

              <template v-if="keadaan === 'MENUNGGU'">
                <p
                  v-if="errorBayar"
                  class="rounded-lg bg-error-container px-4 py-3 text-body-md text-on-error-container"
                  role="alert"
                >
                  {{ errorBayar }}
                </p>
                <button type="button" class="tombol besar" :disabled="membuka" @click="bayar">
                  <span class="material-symbols-outlined" aria-hidden="true">lock</span>
                  {{ membuka ? 'Membuka pembayaran...' : 'Bayar Sekarang' }}
                </button>
                <button
                  v-if="pesanan.payment"
                  type="button"
                  class="tombol muda"
                  :disabled="mengecek"
                  @click="cekStatus"
                >
                  <span class="material-symbols-outlined" aria-hidden="true">sync</span>
                  Cek status pembayaran
                </button>
              </template>
            </aside>
          </div>
        </template>
      </div>
    </main>

    <AppFooter />
  </div>
</template>

<style scoped>
@reference '../../assets/main.css';

.halaman-bayar {
  --container-6xl: 88rem;
}
@media (min-width: 2200px) and (min-height: 1100px) {
  .halaman-bayar {
    --container-6xl: 104rem;
  }
}
.kartu {
  @apply rounded-xl bg-surface-container-lowest shadow-sm;
}
.nomor {
  @apply flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-tertiary-fixed text-label-md text-on-tertiary-fixed;
}
.nomor.gelap {
  @apply bg-primary-container text-on-primary;
}
.metode {
  @apply transition duration-200 hover:bg-surface-container-high;
}
.hasil {
  font-size: 4rem;
}
.salin {
  @apply flex shrink-0 cursor-pointer rounded-lg bg-surface-container-lowest p-2.5 text-secondary shadow-sm transition duration-200 hover:bg-secondary hover:text-on-secondary focus-visible:outline-2 focus-visible:outline-secondary active:scale-95;
}
.tombol {
  @apply flex items-center justify-center gap-2 rounded-lg bg-secondary px-5 py-3 text-label-lg text-on-secondary transition duration-200 hover:bg-primary hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary active:scale-95 disabled:pointer-events-none disabled:opacity-50;
}
.tombol.besar {
  @apply bg-primary py-4 hover:bg-secondary;
}
.tombol.muda {
  @apply bg-surface-container-high text-primary hover:bg-surface-container-highest hover:shadow-none;
}
</style>
