<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppFooter from '@/components/AppFooter.vue'
import AppHeader from '@/components/AppHeader.vue'
import { getBill, getCashToday, getSchedulesByDate, payCash } from '@/services/offlineService'
import { useAuthStore } from '@/stores/auth'
import { angka, hariLengkap, jam, kunciTanggal, rupiah } from '@/utils/format'
import { sebutanTempat, sisaBayar } from '@/utils/pesanan'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const pesanError = (err) => err.response?.data?.message || 'Tidak bisa terhubung ke server'

/* ---------- 1. Tagihan. Kodenya ada di URL (?kode=), jadi aman dimuat ulang ---------- */
const kode = computed(() => (typeof route.query.kode === 'string' ? route.query.kode : ''))
const kodeKetik = ref('')
const tagihan = ref(null)
const memuat = ref(false)
const errorTagihan = ref('')

async function muatTagihan() {
  const diminta = kode.value
  tagihan.value = null
  errorTagihan.value = ''
  uang.value = 0
  errorBayar.value = ''
  baruLunas.value = false
  if (!diminta) return
  memuat.value = true
  try {
    const data = (await getBill(diminta)).data.data
    if (diminta === kode.value) tagihan.value = data
  } catch (err) {
    if (diminta === kode.value) errorTagihan.value = pesanError(err)
  } finally {
    if (diminta === kode.value) memuat.value = false
  }
}

function cariKode() {
  const baru = kodeKetik.value.trim().toUpperCase()
  if (baru === kode.value) muatTagihan()
  else router.push({ query: { kode: baru } })
}

function berikutnya() {
  kodeKetik.value = ''
  router.push({ query: {} })
}

/* ---------- 2. Terima uang ---------- */
const uang = ref(0)
const membayar = ref(false)
const errorBayar = ref('')
const baruLunas = ref(false)

const sekarang = ref(Date.now())
const lunas = computed(() => ['PAID', 'CHECKED_IN'].includes(tagihan.value.status))
const ditolak = computed(
  () =>
    tagihan.value.ditolak ||
    (new Date(tagihan.value.expiredAt) <= sekarang.value
      ? 'Waktu bayar pesanan ini sudah habis, buat pesanan baru'
      : ''),
)
const kembalian = computed(() => uang.value - tagihan.value.totalPrice)

// Uang pas, lalu dibulatkan ke lembaran 50 ribu dan 100 ribu
const pilihanUang = computed(() => {
  const total = tagihan.value.totalPrice
  return [...new Set([total, ...[50000, 100000].map((l) => Math.ceil(total / l) * l)])]
})

// Yang diketik hanya diambil angkanya, lalu ditampilkan dengan titik ribuan
function ketikUang(e) {
  uang.value = Number(e.target.value.replace(/\D/g, '').slice(0, 12))
  e.target.value = uang.value ? angka(uang.value) : ''
}

async function terimaUang() {
  if (membayar.value || kembalian.value < 0) return
  membayar.value = true
  errorBayar.value = ''
  try {
    tagihan.value = (await payCash(tagihan.value.code)).data.data
    baruLunas.value = true
    window.scrollTo({ top: 0, behavior: 'smooth' })
    muatRekap()
  } catch (err) {
    const pesan = pesanError(err)
    // 409: status pesanan berubah, misalnya baru saja dibayar online
    if (err.response?.status === 409) await muatTagihan()
    errorBayar.value = pesan
  } finally {
    membayar.value = false
  }
}

/* ---------- 3. Beli langsung: pilih jadwal, lalu isi data di halaman booking ---------- */
const hariIni = kunciTanggal(new Date())
const tanggal = ref(hariIni)
const jadwal = ref([])
const memuatJadwal = ref(true)
const errorJadwal = ref('')

const bisaDipesan = computed(() =>
  jadwal.value.filter(
    (j) => j.status !== 'DEPARTED' && new Date(j.departureAt).getTime() > sekarang.value,
  ),
)

async function muatJadwal() {
  const diminta = tanggal.value
  if (!diminta) return // kolom tanggal sedang dikosongkan
  memuatJadwal.value = true
  errorJadwal.value = ''
  try {
    const hasil = (await getSchedulesByDate(diminta)).data.data.schedules
    if (diminta === tanggal.value) jadwal.value = hasil
  } catch (err) {
    if (diminta === tanggal.value) errorJadwal.value = pesanError(err)
  } finally {
    if (diminta === tanggal.value) memuatJadwal.value = false
  }
}

/* ---------- 4. Uang tunai hari ini ---------- */
const rekap = ref(null)
async function muatRekap() {
  try {
    rekap.value = (await getCashToday()).data.data
  } catch {
    // Hanya informasi tambahan, loket tetap bisa dipakai
  }
}

let detak
watch(kode, (baru) => {
  muatTagihan()
  if (!baru) muatJadwal() // sisa kursi bisa berubah setelah transaksi
})
watch(tanggal, muatJadwal)
onMounted(() => {
  muatTagihan()
  muatJadwal()
  muatRekap()
  detak = setInterval(() => (sekarang.value = Date.now()), 1000)
})
onBeforeUnmount(() => clearInterval(detak))
</script>

<template>
  <div class="halaman-loket skala-layar flex min-h-screen flex-col bg-background text-on-surface">
    <AppHeader />

    <main class="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
      <div class="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 class="text-headline-lg text-primary">Loket Tunai</h1>
          <p class="text-body-md text-on-surface-variant">
            Terima uang tunai, lalu e-ticket langsung terbit.
          </p>
        </div>
        <div v-if="rekap" class="kartu flex items-center gap-4 px-5 py-3">
          <span class="material-symbols-outlined text-secondary" aria-hidden="true">payments</span>
          <p>
            <span class="block text-body-sm text-on-surface-variant"
              >Tunai kamu terima hari ini, {{ rekap.transaksi.length }} transaksi</span
            >
            <strong class="text-headline-sm text-primary">{{ rupiah(rekap.total) }}</strong>
          </p>
        </div>
      </div>

      <!-- Tagihan satu pesanan -->
      <template v-if="kode">
        <button type="button" class="tautan mb-4" @click="berikutnya">
          <span class="material-symbols-outlined" aria-hidden="true">arrow_back</span>
          Kembali ke loket
        </button>

        <p
          v-if="memuat"
          class="py-20 text-center text-body-lg text-on-surface-variant"
          role="status"
        >
          Memuat tagihan...
        </p>
        <div v-else-if="!tagihan" class="kartu flex flex-col items-center gap-4 p-10 text-center">
          <p class="text-headline-sm text-primary" role="alert">{{ errorTagihan }}</p>
          <p class="text-body-md text-on-surface-variant">Kode yang dicari: {{ kode }}</p>
          <button type="button" class="tombol" @click="muatTagihan">Coba lagi</button>
        </div>

        <div v-else class="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
          <section class="kartu flex flex-col gap-5 p-5 sm:p-6" aria-label="Isi pesanan">
            <div>
              <p class="text-body-md text-on-surface-variant">Kode booking {{ tagihan.code }}</p>
              <h2 class="text-headline-md text-primary">
                {{ tagihan.schedule.ship.name }}, {{ tagihan.schedule.route.origin.city }} ke
                {{ tagihan.schedule.route.destination.city }}
              </h2>
              <p class="text-body-lg">
                {{ hariLengkap(tagihan.schedule.departureAt) }} pukul
                {{ jam(tagihan.schedule.departureAt) }} WIB
              </p>
              <p class="text-body-md text-on-surface-variant">
                <template v-if="tagihan.userId === auth.user.id">Dibeli langsung di loket</template>
                <template v-else
                  >Dipesan oleh {{ tagihan.user.name
                  }}{{ tagihan.user.phone ? `, ${tagihan.user.phone}` : '' }}</template
                >
              </p>
            </div>
            <ul class="flex flex-col gap-2">
              <li v-for="o in tagihan.passengers" :key="`p${o.id}`" class="baris">
                <span class="min-w-0">
                  <strong class="block text-label-lg break-words text-primary">{{ o.name }}</strong>
                  <span class="text-body-sm text-on-surface-variant"
                    >{{ o.gender === 'PEREMPUAN' ? 'Perempuan' : 'Laki-laki' }},
                    {{ o.age }} tahun</span
                  >
                </span>
                <strong class="shrink-0 text-label-lg text-primary"
                  >{{ sebutanTempat(tagihan) }} {{ o.seatNumber }}</strong
                >
              </li>
              <li v-for="b in tagihan.cargoItems" :key="`b${b.id}`" class="baris">
                <span class="min-w-0">
                  <strong class="block text-label-lg break-words text-primary">{{
                    b.description
                  }}</strong>
                  <span class="text-body-sm text-on-surface-variant"
                    >{{ angka(b.weightKg) }} kg, {{ angka(b.lengthCm) }} x {{ angka(b.widthCm) }} x
                    {{ angka(b.heightCm) }} cm</span
                  >
                </span>
                <span class="shrink-0 text-label-lg">{{ rupiah(b.price) }}</span>
              </li>
            </ul>
          </section>

          <!-- Sudah lunas -->
          <section
            v-if="lunas"
            class="kartu flex flex-col items-center gap-4 p-6 text-center"
            aria-live="polite"
          >
            <span
              class="besar material-symbols-outlined text-on-tertiary-container"
              aria-hidden="true"
              >check_circle</span
            >
            <h2 class="text-headline-md text-primary">
              {{ baruLunas ? 'Pembayaran tercatat' : 'Pesanan ini sudah lunas' }}
            </h2>
            <dl v-if="baruLunas" class="w-full rounded-xl bg-surface-container-low p-4">
              <dt class="text-body-md text-on-surface-variant">Kembalian</dt>
              <dd class="text-headline-lg text-primary">{{ rupiah(kembalian) }}</dd>
            </dl>
            <p v-else class="text-body-md text-on-surface-variant">
              {{
                tagihan.payment?.method === 'OFFLINE'
                  ? 'Dibayar tunai di loket.'
                  : 'Dibayar online oleh pemesan. Jangan terima uang lagi.'
              }}
            </p>
            <router-link
              v-if="tagihan.userId === auth.user.id"
              :to="{ name: 'ticket', params: { bookingCode: tagihan.code } }"
              class="tombol w-full"
            >
              <span class="material-symbols-outlined" aria-hidden="true">print</span>
              Buka dan cetak e-ticket
            </router-link>
            <p v-else class="text-body-md">
              E-ticket sudah ada di akun {{ tagihan.user.name }}, menu Riwayat Pesanan.
            </p>
            <button type="button" class="tombol muda w-full" @click="berikutnya">
              Transaksi berikutnya
            </button>
          </section>

          <!-- Tidak bisa dibayar -->
          <section
            v-else-if="ditolak"
            class="kartu flex flex-col items-center gap-4 p-6 text-center"
          >
            <span class="besar material-symbols-outlined text-error" aria-hidden="true">block</span>
            <h2 class="text-headline-sm text-primary" role="alert">{{ ditolak }}</h2>
            <button type="button" class="tombol w-full" @click="berikutnya">
              Kembali ke loket
            </button>
          </section>

          <!-- Terima uang -->
          <form v-else class="kartu flex flex-col gap-5 p-5 sm:p-6" @submit.prevent="terimaUang">
            <div class="rounded-xl bg-primary p-5 text-on-primary">
              <p class="text-body-md text-primary-fixed-dim">Total tagihan</p>
              <p class="text-headline-xl">{{ rupiah(tagihan.totalPrice) }}</p>
              <p class="text-body-md text-primary-fixed-dim">
                Bayar dalam
                <strong class="text-on-primary tabular-nums">{{
                  sisaBayar(tagihan, sekarang)
                }}</strong>
              </p>
            </div>

            <div class="flex flex-col gap-2">
              <label for="uangDiterima" class="text-label-lg text-primary">Uang diterima</label>
              <div
                class="flex items-center gap-2 rounded-lg bg-surface-container-low px-4 py-3 ring-1 ring-outline-variant/60 transition duration-200 focus-within:ring-2 focus-within:ring-secondary hover:ring-secondary/60"
              >
                <span class="text-headline-sm text-on-surface-variant" aria-hidden="true">Rp</span>
                <input
                  id="uangDiterima"
                  :value="uang ? angka(uang) : ''"
                  inputmode="numeric"
                  autocomplete="off"
                  placeholder="0"
                  class="w-full min-w-0 bg-transparent text-headline-sm text-on-surface outline-none placeholder:text-outline"
                  @input="ketikUang"
                />
              </div>
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="(n, i) in pilihanUang"
                  :key="n"
                  type="button"
                  class="pecahan"
                  :aria-pressed="uang === n"
                  @click="uang = n"
                >
                  {{ i ? rupiah(n) : 'Uang pas' }}
                </button>
              </div>
            </div>

            <p
              class="flex flex-wrap items-baseline justify-between gap-x-4 rounded-lg px-4 py-3"
              :class="
                uang && kembalian < 0
                  ? 'bg-error-container text-on-error-container'
                  : 'bg-surface-container-low text-primary'
              "
              role="status"
            >
              <span class="text-label-lg">{{
                uang && kembalian < 0 ? 'Uang kurang' : 'Kembalian'
              }}</span>
              <strong class="text-headline-sm">{{
                uang ? rupiah(Math.abs(kembalian)) : '-'
              }}</strong>
            </p>

            <p
              v-if="errorBayar"
              class="rounded-lg bg-error-container px-4 py-3 text-body-md text-on-error-container"
              role="alert"
            >
              {{ errorBayar }}
            </p>
            <button type="submit" class="tombol py-4" :disabled="membayar || kembalian < 0">
              <span class="material-symbols-outlined" aria-hidden="true">point_of_sale</span>
              {{ membayar ? 'Mencatat...' : 'Uang diterima, terbitkan tiket' }}
            </button>
          </form>
        </div>
      </template>

      <!-- Halaman awal loket -->
      <div v-else class="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
        <section class="kartu flex flex-col gap-5 p-5 sm:p-6">
          <div class="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 class="text-headline-sm text-primary">Beli langsung di loket</h2>
              <p class="text-body-md text-on-surface-variant">
                Pilih kapal, isi datanya, lalu terima uangnya.
              </p>
            </div>
            <label class="flex flex-col gap-1 text-label-md text-on-surface-variant">
              Tanggal berangkat
              <input v-model="tanggal" type="date" required :min="hariIni" class="kolom tanggal" />
            </label>
          </div>

          <p v-if="errorJadwal" class="flex flex-wrap items-center gap-3 text-error" role="alert">
            {{ errorJadwal }}
            <button type="button" class="tautan" @click="muatJadwal">Coba lagi</button>
          </p>
          <p
            v-else-if="memuatJadwal"
            class="py-10 text-center text-body-md text-on-surface-variant"
            role="status"
          >
            Memuat jadwal...
          </p>
          <p
            v-else-if="!bisaDipesan.length"
            class="py-10 text-center text-body-md text-on-surface-variant"
          >
            Tidak ada kapal lagi di tanggal ini. Coba tanggal lain.
          </p>
          <ul v-else class="flex flex-col gap-3">
            <li v-for="j in bisaDipesan" :key="j.id" class="baris jadwal">
              <div class="flex min-w-0 items-center gap-4">
                <strong class="text-headline-sm text-primary tabular-nums">{{
                  jam(j.departureAt)
                }}</strong>
                <div class="min-w-0">
                  <p class="text-label-lg text-primary">
                    {{ j.ship.name }}
                    <span v-if="j.status === 'DELAYED'" class="text-error">(ditunda)</span>
                  </p>
                  <p class="text-body-sm text-on-surface-variant">
                    {{ j.route.origin.city }} ke {{ j.route.destination.city }},
                    {{ rupiah(j.route.basePrice) }}
                  </p>
                </div>
              </div>
              <div class="flex gap-2">
                <component
                  :is="t.sisa > 0 ? 'router-link' : 'span'"
                  v-for="t in [
                    {
                      nama: 'booking-passenger',
                      ikon: 'person',
                      label: 'Penumpang',
                      sisa: j.availableSeats,
                      satuan: 'tempat',
                    },
                    {
                      nama: 'booking-cargo',
                      ikon: 'package_2',
                      label: 'Barang',
                      sisa: j.availableCargoKg,
                      satuan: 'kg',
                    },
                  ]"
                  :key="t.nama"
                  :to="t.sisa > 0 ? { name: t.nama, query: { scheduleId: j.id } } : undefined"
                  class="pesan"
                  :class="t.sisa > 0 || 'habis'"
                >
                  <span class="material-symbols-outlined" aria-hidden="true">{{ t.ikon }}</span>
                  <span>
                    <span class="block text-label-lg">{{ t.label }}</span>
                    <span class="block text-body-sm">{{
                      t.sisa > 0 ? `Sisa ${angka(t.sisa)} ${t.satuan}` : 'Penuh'
                    }}</span>
                  </span>
                </component>
              </div>
            </li>
          </ul>
        </section>

        <div class="flex flex-col gap-6 max-lg:order-first">
          <form class="kartu flex flex-col gap-3 p-5 sm:p-6" @submit.prevent="cariKode">
            <div>
              <h2 class="text-headline-sm text-primary">Sudah punya kode booking</h2>
              <p class="text-body-md text-on-surface-variant">
                Untuk pembeli yang memesan online dan mau bayar tunai.
              </p>
            </div>
            <label for="kodeBooking" class="sr-only">Kode booking</label>
            <input
              id="kodeBooking"
              v-model="kodeKetik"
              required
              pattern=".*\S.*"
              title="Isi kode booking"
              autocomplete="off"
              placeholder="PX-20270110-7KQ2M"
              class="kolom uppercase"
            />
            <button type="submit" class="tombol">Cari tagihan</button>
          </form>

          <section v-if="rekap?.transaksi.length" class="kartu p-5 sm:p-6">
            <h2 class="mb-3 text-headline-sm text-primary">Transaksi hari ini</h2>
            <ul class="daftar flex flex-col gap-2 overflow-y-auto">
              <li v-for="t in rekap.transaksi" :key="t.id">
                <router-link :to="{ query: { kode: t.booking.code } }" class="baris tekan">
                  <span class="min-w-0">
                    <strong class="block text-label-lg break-words text-primary">{{
                      t.booking.code
                    }}</strong>
                    <span class="text-body-sm text-on-surface-variant"
                      >{{ jam(t.paidAt) }} WIB, {{ t.booking.schedule.ship.name }}</span
                    >
                  </span>
                  <span class="shrink-0 text-label-lg">{{ rupiah(t.amount) }}</span>
                </router-link>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </main>

    <AppFooter />
  </div>
</template>

<style scoped>
@reference '../../assets/main.css';

.halaman-loket {
  --container-6xl: 88rem;
}
@media (min-width: 2200px) and (min-height: 1100px) {
  .halaman-loket {
    --container-6xl: 104rem;
  }
}
.kartu {
  @apply rounded-xl bg-surface-container-lowest shadow-sm;
}
.besar {
  font-size: 3.5rem;
}
.daftar {
  max-height: 22rem;
}
.baris {
  @apply flex items-center justify-between gap-4 rounded-lg bg-surface-container-low px-4 py-3;
}
.baris.jadwal {
  @apply flex-wrap transition duration-200 hover:bg-surface-container;
}
.baris.tekan {
  @apply transition duration-200 hover:bg-surface-container-high focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-secondary;
}
.pesan {
  @apply flex items-center gap-2 rounded-lg bg-surface-container-lowest px-3 py-2 text-secondary shadow-sm transition duration-200 hover:bg-secondary hover:text-on-secondary hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary active:scale-95;
}
.pesan.habis {
  @apply pointer-events-none text-on-surface-variant opacity-60 shadow-none;
}
.kolom {
  @apply w-full min-w-0 rounded-lg bg-surface-container-low px-4 py-3 text-body-lg text-on-surface ring-1 ring-outline-variant/60 transition duration-200 placeholder:text-outline hover:ring-secondary/60 focus:outline-2 focus:outline-secondary;
}
.kolom.tanggal {
  @apply cursor-pointer px-3 py-2 text-body-md;
}
.pecahan {
  @apply cursor-pointer rounded-full bg-surface-container-high px-4 py-2 text-label-lg text-primary transition duration-200 hover:bg-surface-container-highest focus-visible:outline-2 focus-visible:outline-secondary active:scale-95 aria-pressed:bg-secondary aria-pressed:text-on-secondary;
}
.tautan {
  @apply flex w-fit cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-label-lg text-secondary transition duration-200 hover:bg-surface-container-high focus-visible:outline-2 focus-visible:outline-secondary;
}
.tombol {
  @apply flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-secondary px-5 py-3 text-label-lg text-on-secondary transition duration-200 hover:bg-primary hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary active:scale-95 disabled:pointer-events-none disabled:opacity-50;
}
.tombol.muda {
  @apply bg-surface-container-high text-primary hover:bg-surface-container-highest hover:shadow-none;
}
</style>
