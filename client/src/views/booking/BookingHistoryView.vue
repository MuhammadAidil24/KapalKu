<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import AppFooter from '@/components/AppFooter.vue'
import AppHeader from '@/components/AppHeader.vue'
import KartuPesanan from '@/components/booking/KartuPesanan.vue'
import PanelBatal from '@/components/booking/PanelBatal.vue'
import { getMyBookings } from '@/services/bookingService'
import { useAuthStore } from '@/stores/auth'
import { hariSingkat, jam, rupiah } from '@/utils/format'
import { kelompok, label } from '@/utils/pesanan'

const auth = useAuthStore()
const inisial = computed(() => (auth.user?.name || '?').charAt(0).toUpperCase())

/* ---------- 1. Ambil pesanan dari server ---------- */
const pesanan = ref([])
const memuat = ref(true)
const errorMuat = ref('')

async function muat() {
  memuat.value = true
  errorMuat.value = ''
  try {
    pesanan.value = (await getMyBookings()).data.data
  } catch {
    errorMuat.value = 'Pesanan gagal dimuat. Pastikan server menyala, lalu coba lagi.'
  } finally {
    memuat.value = false
  }
}

// Berdetak tiap detik untuk hitung mundur pembayaran dan perubahan status
const sekarang = ref(Date.now())
let detak
onMounted(() => {
  muat()
  detak = setInterval(() => (sekarang.value = Date.now()), 1000)
})
onBeforeUnmount(() => clearInterval(detak))

/* ---------- 2. Tab, pencarian, dan filter ---------- */
const tab = ref('SEMUA')
const cari = ref('')
const jenis = ref('')
const rentang = ref(0) // hari terakhir sejak dipesan, 0 = semua

const denganKelompok = computed(() =>
  pesanan.value.map((p) => ({ p, k: kelompok(p, sekarang.value) })),
)
const daftarTab = computed(() =>
  [
    ['SEMUA', 'Semua Pesanan'],
    ['AKTIF', 'Tiket Aktif'],
    ['MENUNGGU', 'Menunggu Pembayaran'],
    ['SELESAI', 'Selesai'],
    ['BATAL', 'Dibatalkan & Refund'],
  ].map(([id, nama]) => ({
    id,
    nama,
    banyak: denganKelompok.value.filter((x) => id === 'SEMUA' || x.k === id).length,
  })),
)

const hasil = computed(() => {
  const kata = cari.value.trim().toLowerCase()
  const sejak = rentang.value ? sekarang.value - rentang.value * 86400000 : 0
  return denganKelompok.value.filter(({ p, k }) => {
    const { ship, route } = p.schedule
    const teks = [
      p.code,
      ship.name,
      route.origin.name,
      route.origin.city,
      route.destination.name,
      route.destination.city,
    ]
    return (
      (tab.value === 'SEMUA' || k === tab.value) &&
      (!jenis.value || p.type === jenis.value) &&
      new Date(p.createdAt).getTime() >= sejak &&
      teks.join(' ').toLowerCase().includes(kata)
    )
  })
})

// Yang harus dibayar paling atas, lalu yang paling dekat berangkat
const berjalan = computed(() =>
  hasil.value
    .filter(({ k }) => k === 'MENUNGGU' || k === 'AKTIF')
    .sort(
      (a, b) =>
        (b.k === 'MENUNGGU') - (a.k === 'MENUNGGU') ||
        new Date(a.p.schedule.departureAt) - new Date(b.p.schedule.departureAt),
    )
    .map(({ p }) => p),
)
const lewat = computed(() =>
  hasil.value.filter(({ k }) => k === 'SELESAI' || k === 'BATAL').map(({ p }) => p),
)

function resetFilter() {
  tab.value = 'SEMUA'
  cari.value = ''
  jenis.value = ''
  rentang.value = 0
}

/* ---------- 3. Pembatalan ---------- */
const kodeBatal = ref('') // pesanan yang panel pembatalannya terbuka
const pesan = ref('')

function selesaiBatal(baru) {
  pesanan.value = pesanan.value.map((p) => (p.code === baru.code ? baru : p))
  kodeBatal.value = ''
  const refund = baru.refunds.at(-1)
  pesan.value = refund
    ? `Refund ${rupiah(refund.amount)} untuk ${baru.code} sudah diajukan dan menunggu persetujuan admin.`
    : `Pesanan ${baru.code} sudah dibatalkan.`
}
async function statusBerubah(teks) {
  kodeBatal.value = ''
  pesan.value = teks
  await muat()
}

/* ---------- 4. Isi kecil lainnya ---------- */
const isiPesanan = (p) =>
  p.type === 'BARANG' ? `${p.cargoItems.length} barang` : `${p.passengers.length} penumpang`

const pesanLagi = (p) => ({
  name: 'schedule-result',
  query: {
    origin: p.schedule.route.origin.id,
    destination: p.schedule.route.destination.id,
    type: p.type,
  },
})

const tanyaJawab = [
  [
    'Berapa dana yang kembali kalau aku membatalkan tiket?',
    'Paling lambat 24 jam sebelum berangkat, dana kembali 100%. Antara 24 dan 12 jam sebelum berangkat, kembali 50%. Kurang dari 12 jam, pesanan tidak bisa dibatalkan.',
  ],
  [
    'Bagaimana kalau kapalnya yang batal berangkat?',
    'Dana kembali 100%, kapan pun kamu mengajukannya. Buka pesanannya di halaman ini, lalu pilih Ajukan Refund.',
  ],
  [
    'Apakah bisa membatalkan sebagian penumpang saja?',
    'Belum bisa. Pembatalan berlaku untuk seluruh isi pesanan.',
  ],
]
</script>

<template>
  <div class="halaman-riwayat skala-layar flex min-h-screen flex-col bg-background text-on-surface">
    <AppHeader />

    <main class="flex-1 pb-12">
      <section class="bg-surface-container-low py-6 shadow-sm">
        <div
          class="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-4 sm:px-6 md:flex-row md:items-center"
        >
          <div>
            <p class="text-body-md text-on-surface-variant">
              Riwayat pemesanan dan pengembalian dana
            </p>
            <h1 class="text-headline-lg text-primary">Manajemen Tiket & Refund</h1>
          </div>
          <div
            class="flex min-w-0 items-center gap-3 rounded-xl bg-surface-container-lowest px-4 py-2.5 shadow-sm"
          >
            <span
              class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary-container text-headline-sm text-primary"
              aria-hidden="true"
              >{{ inisial }}</span
            >
            <span class="min-w-0">
              <span class="block truncate text-label-lg text-primary">{{ auth.user?.name }}</span>
              <span class="block truncate text-body-sm text-on-surface-variant">{{
                auth.user?.email
              }}</span>
            </span>
          </div>
        </div>
      </section>

      <div class="mx-auto flex max-w-6xl flex-col gap-6 px-4 pt-6 sm:px-6">
        <div class="flex flex-col gap-4">
          <div
            class="deret flex gap-2 overflow-x-auto p-1"
            role="group"
            aria-label="Status pesanan"
          >
            <button
              v-for="t in daftarTab"
              :key="t.id"
              type="button"
              class="tab"
              :aria-pressed="tab === t.id"
              @click="tab = t.id"
            >
              {{ t.nama }}
              <span class="jumlah">{{ t.banyak }}</span>
            </button>
          </div>

          <div class="grid gap-3 md:grid-cols-[minmax(0,1fr)_14rem_14rem]">
            <label class="relative">
              <span class="sr-only">Cari pesanan</span>
              <span class="ikon-kolom material-symbols-outlined" aria-hidden="true">search</span>
              <input
                v-model="cari"
                type="search"
                class="kolom"
                placeholder="Cari kode booking, kapal, atau rute"
              />
            </label>
            <label class="relative">
              <span class="sr-only">Waktu pemesanan</span>
              <span class="ikon-kolom material-symbols-outlined" aria-hidden="true"
                >calendar_month</span
              >
              <select v-model="rentang" class="kolom cursor-pointer">
                <option :value="0">Semua waktu</option>
                <option :value="7">7 hari terakhir</option>
                <option :value="30">30 hari terakhir</option>
                <option :value="365">1 tahun terakhir</option>
              </select>
            </label>
            <label class="relative">
              <span class="sr-only">Jenis pesanan</span>
              <span class="ikon-kolom material-symbols-outlined" aria-hidden="true"
                >confirmation_number</span
              >
              <select v-model="jenis" class="kolom cursor-pointer">
                <option value="">Semua jenis</option>
                <option value="PENUMPANG">Tiket penumpang</option>
                <option value="BARANG">Kirim barang</option>
              </select>
            </label>
          </div>
        </div>

        <p
          v-if="pesan"
          class="flex items-center justify-between gap-4 rounded-lg bg-secondary-fixed px-4 py-3 text-body-md text-on-secondary-fixed"
          role="status"
        >
          {{ pesan }}
          <button type="button" class="tutup" aria-label="Tutup pesan" @click="pesan = ''">
            <span class="material-symbols-outlined" aria-hidden="true">close</span>
          </button>
        </p>

        <p
          v-if="memuat && !pesanan.length"
          class="py-20 text-center text-body-lg text-on-surface-variant"
          role="status"
        >
          Memuat pesanan...
        </p>

        <div v-else-if="errorMuat" class="kosong" role="alert">
          <h2 class="text-headline-sm text-primary">{{ errorMuat }}</h2>
          <button type="button" class="tombol" @click="muat">Coba lagi</button>
        </div>

        <div v-else-if="!pesanan.length" class="kosong">
          <h2 class="text-headline-sm text-primary">Kamu belum punya pesanan.</h2>
          <router-link :to="{ name: 'search-schedule' }" class="tombol">Cari tiket</router-link>
        </div>

        <div v-else-if="!hasil.length" class="kosong">
          <h2 class="text-headline-sm text-primary">Tidak ada pesanan yang cocok.</h2>
          <button type="button" class="tombol" @click="resetFilter">Tampilkan semua</button>
        </div>

        <template v-else>
          <template v-for="p in berjalan" :key="p.code">
            <KartuPesanan
              :pesanan="p"
              :sekarang="sekarang"
              :panel-terbuka="kodeBatal === p.code"
              @batalkan="kodeBatal = kodeBatal === p.code ? '' : p.code"
            />
            <PanelBatal
              v-if="kodeBatal === p.code"
              :pesanan="p"
              :sekarang="sekarang"
              @tutup="kodeBatal = ''"
              @selesai="selesaiBatal"
              @berubah="statusBerubah"
            />
          </template>

          <section v-if="lewat.length" class="flex flex-col gap-3" aria-label="Pesanan sebelumnya">
            <h2 class="mt-2 flex items-center gap-2 text-headline-sm text-primary">
              <span class="material-symbols-outlined text-secondary" aria-hidden="true"
                >history</span
              >
              Pesanan Sebelumnya
            </h2>
            <article
              v-for="p in lewat"
              :key="p.code"
              class="flex flex-col gap-4 rounded-xl bg-surface-container-lowest p-5 shadow-sm transition-shadow duration-200 hover:shadow-md md:flex-row md:items-center"
            >
              <span
                class="hidden h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-surface-container-low text-secondary md:flex"
                aria-hidden="true"
              >
                <span class="material-symbols-outlined">{{
                  p.type === 'BARANG' ? 'package_2' : 'directions_boat'
                }}</span>
              </span>
              <div class="min-w-0 flex-1">
                <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <h3 class="text-label-lg text-primary">
                    {{ p.schedule.route.origin.city }} ke {{ p.schedule.route.destination.city }}
                  </h3>
                  <span
                    class="rounded-full px-2.5 py-0.5 text-label-md"
                    :class="label(p, sekarang).warna"
                    >{{ label(p, sekarang).teks }}</span
                  >
                </div>
                <p class="text-body-md text-on-surface-variant">
                  {{ p.schedule.ship.name }}, {{ hariSingkat(p.schedule.departureAt) }} pukul
                  {{ jam(p.schedule.departureAt) }} WIB, {{ isiPesanan(p) }}
                </p>
                <p class="text-body-sm text-on-surface-variant">Kode booking {{ p.code }}</p>
              </div>
              <div class="flex items-center justify-between gap-4 md:justify-end">
                <div class="md:text-right">
                  <p
                    :class="
                      p.refunds.length
                        ? 'text-body-sm text-on-surface-variant line-through'
                        : 'text-label-lg text-primary'
                    "
                  >
                    {{ rupiah(p.totalPrice) }}
                  </p>
                  <p v-if="p.refunds.length" class="text-label-lg text-primary">
                    Refund {{ rupiah(p.refunds.at(-1).amount) }}
                  </p>
                </div>
                <router-link :to="pesanLagi(p)" class="tombol shrink-0">Pesan Lagi</router-link>
              </div>
            </article>
          </section>
        </template>

        <section class="mt-4 flex flex-col gap-3" aria-labelledby="judul-tanya">
          <h2 id="judul-tanya" class="text-headline-sm text-primary">
            Pertanyaan Seputar Pembatalan & Refund
          </h2>
          <details
            v-for="[tanya, jawab] in tanyaJawab"
            :key="tanya"
            class="tanya rounded-xl bg-surface-container-lowest shadow-sm"
          >
            <summary>
              {{ tanya }}
              <span class="panah material-symbols-outlined" aria-hidden="true">expand_more</span>
            </summary>
            <p class="px-5 pb-4 text-body-md text-on-surface-variant">{{ jawab }}</p>
          </details>
        </section>
      </div>
    </main>

    <AppFooter />
  </div>
</template>

<style scoped>
@reference '../../assets/main.css';

.halaman-riwayat {
  --container-6xl: 88rem;
}
@media (min-width: 2200px) and (min-height: 1100px) {
  .halaman-riwayat {
    --container-6xl: 104rem;
  }
}
.deret {
  scrollbar-width: none;
}
.tab {
  @apply flex shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-surface-container-lowest px-4 py-2 text-label-lg whitespace-nowrap text-on-surface-variant shadow-sm transition duration-200 hover:bg-surface-container-high hover:text-primary focus-visible:outline-2 focus-visible:outline-secondary active:scale-95 aria-pressed:bg-primary aria-pressed:text-on-primary;
}
.jumlah {
  @apply rounded-full bg-surface-container-high px-2 text-label-md text-on-surface-variant;
}
.tab[aria-pressed='true'] .jumlah {
  @apply bg-secondary text-on-secondary;
}
.kolom {
  @apply w-full rounded-lg bg-surface-container-lowest py-2.5 pr-3 pl-11 text-body-lg text-on-surface shadow-sm ring-1 ring-transparent transition duration-200 placeholder:text-outline hover:ring-secondary-container focus:outline-2 focus:outline-secondary;
}
.ikon-kolom {
  @apply pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-outline;
}
.tombol {
  @apply rounded-lg bg-surface-container-high px-4 py-2.5 text-label-lg text-primary transition duration-200 hover:bg-primary hover:text-on-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary active:scale-95;
}
.kosong {
  @apply flex flex-col items-center gap-4 rounded-xl bg-surface-container-lowest p-10 text-center shadow-sm;
}
.tutup {
  @apply flex shrink-0 cursor-pointer rounded-lg p-1 transition hover:bg-surface-container-lowest focus-visible:outline-2 focus-visible:outline-secondary;
}
.tanya summary {
  @apply flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-5 py-4 text-label-lg text-primary transition duration-200 hover:text-secondary focus-visible:outline-2 focus-visible:outline-secondary;
}
.panah {
  @apply transition-transform duration-200;
}
.tanya[open] .panah {
  transform: rotate(180deg);
}
</style>
