<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppFooter from '@/components/AppFooter.vue'
import AppHeader from '@/components/AppHeader.vue'
import ScheduleSearchForm from '@/components/ScheduleSearchForm.vue'
import { searchSchedules } from '@/services/scheduleService'

const route = useRoute()
const router = useRouter()

/* ---------- 1. Isi pencarian, dibaca dari URL ---------- */
const barang = computed(() => route.query.type === 'BARANG')
const jumlah = computed(() => Math.max(1, Math.floor(Number(route.query.jumlah)) || 1))
const satuan = computed(() => (barang.value ? 'kg' : 'penumpang'))
const tanggal = computed(() => route.query.date || '')

/* ---------- 2. Ambil jadwal dari server ---------- */
const jadwal = ref([])
const loading = ref(true)
const errorMsg = ref('')
let nomorMuat = 0

async function muat() {
  const nomor = ++nomorMuat
  loading.value = true
  errorMsg.value = ''
  terpilihId.value = null
  try {
    // Tanggal tidak dikirim, supaya deretan tanggal bisa menampilkan semua pilihan
    const res = await searchSchedules({
      origin: route.query.origin || undefined,
      destination: route.query.destination || undefined,
      type: barang.value ? 'BARANG' : 'PENUMPANG',
    })
    if (nomor === nomorMuat) jadwal.value = res.data.data
  } catch {
    if (nomor !== nomorMuat) return
    jadwal.value = []
    errorMsg.value = 'Jadwal gagal dimuat. Pastikan server menyala, lalu coba lagi.'
  } finally {
    if (nomor === nomorMuat) loading.value = false
  }
}

/* ---------- 3. Format tampilan, semua jam dalam WIB ---------- */
const WIB = 'Asia/Jakarta'
const format = (opsi) => {
  const f = new Intl.DateTimeFormat('id-ID', { timeZone: WIB, ...opsi })
  return (iso) => f.format(new Date(iso))
}
const hariSingkat = format({ weekday: 'short', day: 'numeric', month: 'short' })
const hariLengkap = format({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const jam = (iso) =>
  new Date(iso).toLocaleTimeString('en-GB', { timeZone: WIB, hour: '2-digit', minute: '2-digit' })
const kunciTanggal = (iso) => new Date(iso).toLocaleDateString('en-CA', { timeZone: WIB })
const angka = (n) => n.toLocaleString('id-ID')
const rupiah = (n) => `Rp ${angka(n)}`

function durasi(s) {
  const menit = Math.round((new Date(s.arrivalAt) - new Date(s.departureAt)) / 60000)
  const teks = [menit >= 60 && `${Math.floor(menit / 60)} jam`, menit % 60 && `${menit % 60} menit`]
  return teks.filter(Boolean).join(' ')
}

// Urutan kendaraan untuk jadwal yang transit; kosong berarti langsung
const kendaraan = { BUS: ['directions_bus', 'Bus'], MOBIL: ['directions_car', 'Mobil'] }
function ruas(s) {
  const { transitVehicle, transitFrom, transitTo, destination } = s.route
  if (!transitVehicle) return []
  const singkat = (nama) => nama?.replace('Pelabuhan ', '')
  const [ikon, nama] = kendaraan[transitVehicle]
  const kapal = 'directions_boat'
  const langkah = [
    // transitFrom kosong: bus/mobil langsung dari kota asal
    transitFrom && [kapal, `Kapal ke ${singkat(transitFrom)}`],
    // transitTo kosong: bus/mobil mengantar sampai kota tujuan
    [ikon, `${nama} ke ${transitTo ? singkat(transitTo) : destination.city}`],
    transitTo && [kapal, `Kapal ke ${singkat(destination.name)}`],
  ].filter(Boolean)
  // transitAt = jam berangkat kendaraan terakhir
  if (s.transitAt) langkah.at(-1).push(jam(s.transitAt))
  return langkah
}

const kuota = (s) => (barang.value ? s.availableCargoKg : s.availableSeats)
const cukup = (s) => kuota(s) >= jumlah.value

// Nama rute di bagian atas. Tanpa pilihan pelabuhan berarti semua lintasan
const namaRute = computed(() => {
  const r = jadwal.value[0]?.route
  return route.query.origin && route.query.destination && r
    ? [r.origin.name, r.destination.name]
    : null
})

/* ---------- 4. Pilihan tanggal, filter, dan urutan ---------- */
const daftarTanggal = computed(() => {
  const grup = new Map()
  for (const s of jadwal.value) {
    const kunci = kunciTanggal(s.departureAt)
    const g = grup.get(kunci) || { kunci, contoh: s.departureAt, banyak: 0, termurah: Infinity }
    g.banyak++
    g.termurah = Math.min(g.termurah, s.route.basePrice)
    grup.set(kunci, g)
  }
  return [...grup.values()]
})

function pilihTanggal(kunci) {
  const query = { ...route.query, date: kunci || undefined }
  router.replace({ query })
}

const rentangWaktu = [
  {
    id: 'subuh',
    label: 'Dini Hari',
    jam: '00:00 - 06:00',
    icon: 'wb_twilight',
    dari: 0,
    sampai: 6,
  },
  { id: 'pagi', label: 'Pagi', jam: '06:00 - 12:00', icon: 'light_mode', dari: 6, sampai: 12 },
  { id: 'siang', label: 'Siang - Sore', jam: '12:00 - 18:00', icon: 'sunny', dari: 12, sampai: 18 },
  { id: 'malam', label: 'Malam', jam: '18:00 - 24:00', icon: 'bedtime', dari: 18, sampai: 24 },
]
const pengurut = {
  awal: (a, b) => new Date(a.departureAt) - new Date(b.departureAt),
  murah: (a, b) => a.route.basePrice - b.route.basePrice,
  cepat: (a, b) =>
    new Date(a.arrivalAt) -
    new Date(a.departureAt) -
    (new Date(b.arrivalAt) - new Date(b.departureAt)),
  kuota: (a, b) => kuota(b) - kuota(a),
}

const urutan = ref('awal')
const waktuDipilih = ref([]) // kosong = semua waktu
const kapalDipilih = ref([]) // kosong = semua kapal

const daftarKapal = computed(() => [...new Set(jadwal.value.map((s) => s.ship.name))].sort())

const hasil = computed(() =>
  jadwal.value
    .filter((s) => {
      const j = Number(jam(s.departureAt).slice(0, 2))
      const waktu = rentangWaktu.filter((w) => waktuDipilih.value.includes(w.id))
      return (
        (!tanggal.value || kunciTanggal(s.departureAt) === tanggal.value) &&
        (!waktu.length || waktu.some((w) => j >= w.dari && j < w.sampai)) &&
        (!kapalDipilih.value.length || kapalDipilih.value.includes(s.ship.name))
      )
    })
    .sort(pengurut[urutan.value]),
)

const adaFilter = computed(() => waktuDipilih.value.length > 0 || kapalDipilih.value.length > 0)

function resetFilter() {
  waktuDipilih.value = []
  kapalDipilih.value = []
  urutan.value = 'awal'
}

/* ---------- 5. Jadwal yang dipilih ---------- */
const terpilihId = ref(null)
const terpilih = computed(() => hasil.value.find((s) => s.id === terpilihId.value))
const tujuanBooking = computed(() => ({
  name: barang.value ? 'booking-cargo' : 'booking-passenger',
  query: { scheduleId: terpilihId.value, jumlah: jumlah.value },
}))

/* ---------- 6. Muat ulang kalau pencarian berubah ---------- */
const formTerbuka = ref(false)
const filterTerbuka = ref(false) // hanya berpengaruh di HP & tablet

onMounted(muat)
watch(
  () => [route.query.origin, route.query.destination, route.query.type].join(),
  () => {
    if (route.name !== 'schedule-result') return
    resetFilter()
    muat()
  },
)
watch(
  () => route.fullPath,
  () => (formTerbuka.value = false),
)
</script>

<template>
  <div class="halaman-hasil skala-layar flex min-h-screen flex-col bg-background text-on-surface">
    <AppHeader />

    <main class="flex-1">
      <!-- Ringkasan pencarian -->
      <section class="bg-primary-container text-on-primary">
        <div class="mx-auto max-w-6xl px-4 py-4 sm:px-6">
          <div class="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
              <div class="flex items-center gap-3">
                <span
                  class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-container-high/20 text-secondary-fixed"
                  aria-hidden="true"
                >
                  <span class="material-symbols-outlined">directions_boat</span>
                </span>
                <div>
                  <p class="text-label-sm text-primary-fixed-dim uppercase">Lintasan</p>
                  <p class="flex flex-wrap items-center gap-x-2 text-headline-sm">
                    <template v-if="namaRute">
                      {{ namaRute[0] }}
                      <span
                        class="material-symbols-outlined text-secondary-fixed-dim"
                        aria-label="ke"
                        >arrow_forward</span
                      >
                      {{ namaRute[1] }}
                    </template>
                    <template v-else>{{
                      route.query.origin ? 'Lintasan pilihanmu' : 'Semua lintasan'
                    }}</template>
                  </p>
                </div>
              </div>
              <ul class="flex flex-wrap gap-x-5 gap-y-2 text-label-lg">
                <li class="flex items-center gap-1.5">
                  <span
                    class="material-symbols-outlined text-secondary-container"
                    aria-hidden="true"
                    >calendar_today</span
                  >
                  {{ tanggal ? hariLengkap(`${tanggal}T12:00:00+07:00`) : 'Semua tanggal' }}
                </li>
                <li class="flex items-center gap-1.5">
                  <span
                    class="material-symbols-outlined text-secondary-container"
                    aria-hidden="true"
                    >{{ barang ? 'local_shipping' : 'group' }}</span
                  >
                  {{ angka(jumlah) }} {{ barang ? 'kg barang' : 'penumpang' }}
                </li>
              </ul>
            </div>
            <button
              type="button"
              class="group flex items-center justify-center gap-2 rounded-lg bg-surface-container-lowest/10 px-4 py-2.5 text-label-lg whitespace-nowrap transition duration-200 hover:bg-surface-container-lowest/25 focus-visible:outline-2 focus-visible:outline-primary-fixed"
              aria-controls="ubahPencarian"
              :aria-expanded="formTerbuka"
              @click="formTerbuka = !formTerbuka"
            >
              <span
                class="material-symbols-outlined transition-transform duration-300 motion-safe:group-hover:rotate-90"
                aria-hidden="true"
                >{{ formTerbuka ? 'close' : 'tune' }}</span
              >
              {{ formTerbuka ? 'Tutup' : 'Ubah Pencarian' }}
            </button>
          </div>
          <div v-if="formTerbuka" id="ubahPencarian" class="mt-4">
            <ScheduleSearchForm />
          </div>
        </div>
      </section>

      <!-- Deretan tanggal -->
      <nav
        v-if="daftarTanggal.length"
        aria-label="Pilih tanggal"
        class="bg-surface-container-low shadow-sm"
      >
        <div class="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-3 sm:px-6">
          <button type="button" class="tanggal" :aria-pressed="!tanggal" @click="pilihTanggal('')">
            <span class="text-label-sm">Tampilkan</span>
            <span class="text-label-lg">Semua tanggal</span>
            <span class="text-label-sm">{{ jadwal.length }} jadwal</span>
          </button>
          <button
            v-for="t in daftarTanggal"
            :key="t.kunci"
            type="button"
            class="tanggal"
            :aria-pressed="tanggal === t.kunci"
            @click="pilihTanggal(t.kunci)"
          >
            <span class="text-label-sm">{{ hariSingkat(t.contoh) }}</span>
            <span v-if="!barang" class="text-label-lg">{{ rupiah(t.termurah) }}</span>
            <span class="text-label-sm">{{ t.banyak }} jadwal</span>
          </button>
        </div>
      </nav>

      <div class="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <!-- Info -->
        <div
          class="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-container-high/60 p-4"
        >
          <p class="flex items-center gap-3 text-body-md">
            <span
              class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-on-secondary"
              aria-hidden="true"
              ><span class="material-symbols-outlined">info</span></span
            >
            <span
              >Semua jam dalam WIB. Sisa {{ barang ? 'kapasitas' : 'kursi' }} bisa berubah kalau ada
              pemesanan lain.</span
            >
          </p>
          <button
            type="button"
            :disabled="loading"
            class="segarkan flex items-center gap-1.5 rounded px-2 py-1 text-label-lg text-secondary transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-secondary disabled:opacity-60"
            @click="muat"
          >
            <span
              class="material-symbols-outlined transition-transform duration-500"
              aria-hidden="true"
              >refresh</span
            >
            Perbarui
          </button>
        </div>

        <div class="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
          <!-- Filter -->
          <aside
            class="rounded-xl bg-surface-container-lowest p-5 shadow-md lg:sticky lg:top-24 lg:col-span-4"
            aria-label="Filter jadwal"
          >
            <div class="flex items-center justify-between gap-3">
              <h2 class="flex items-center gap-2 text-headline-sm text-primary">
                <span class="material-symbols-outlined" aria-hidden="true">filter_alt</span>
                Filter Pelayaran
              </h2>
              <button
                type="button"
                class="rounded text-label-lg text-secondary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-secondary max-lg:hidden"
                @click="resetFilter"
              >
                Reset
              </button>
              <button
                type="button"
                class="flex h-10 w-10 items-center justify-center rounded-lg text-primary transition-colors hover:bg-surface-container-low focus-visible:outline-2 focus-visible:outline-secondary lg:hidden"
                aria-controls="isiFilter"
                :aria-expanded="filterTerbuka"
                :aria-label="filterTerbuka ? 'Tutup filter' : 'Buka filter'"
                @click="filterTerbuka = !filterTerbuka"
              >
                <span
                  class="material-symbols-outlined transition-transform duration-200"
                  :class="{ 'rotate-180': filterTerbuka }"
                  aria-hidden="true"
                  >expand_more</span
                >
              </button>
            </div>

            <div
              id="isiFilter"
              class="mt-5 flex-col gap-6 lg:flex"
              :class="filterTerbuka ? 'flex' : 'hidden'"
            >
              <div class="flex flex-col gap-2">
                <label for="urutan" class="judul">Urutkan berdasarkan</label>
                <select
                  id="urutan"
                  v-model="urutan"
                  class="w-full cursor-pointer rounded-lg bg-surface-container-low px-3 py-2.5 text-label-lg transition-colors hover:bg-surface-container focus:outline-2 focus:outline-secondary"
                >
                  <option value="awal">Berangkat paling awal</option>
                  <option v-if="!barang" value="murah">Harga terendah</option>
                  <option value="cepat">Durasi tercepat</option>
                  <option value="kuota">Sisa kuota terbanyak</option>
                </select>
              </div>

              <fieldset>
                <legend class="judul mb-2">Waktu keberangkatan</legend>
                <div class="grid grid-cols-2 gap-2">
                  <label
                    v-for="w in rentangWaktu"
                    :key="w.id"
                    class="cursor-pointer rounded-lg bg-surface-container-low p-2.5 ring-1 ring-transparent transition duration-200 hover:bg-surface-container has-checked:bg-surface-container-high has-checked:ring-secondary has-focus-visible:outline-2 has-focus-visible:outline-secondary"
                  >
                    <span class="mb-1 flex items-center justify-between">
                      <span class="material-symbols-outlined text-secondary" aria-hidden="true">{{
                        w.icon
                      }}</span>
                      <input
                        v-model="waktuDipilih"
                        type="checkbox"
                        :value="w.id"
                        class="accent-secondary"
                      />
                    </span>
                    <span class="block text-label-lg text-primary">{{ w.label }}</span>
                    <span class="block text-body-sm text-on-surface-variant">{{ w.jam }}</span>
                  </label>
                </div>
              </fieldset>

              <fieldset v-if="daftarKapal.length">
                <legend class="judul mb-2">Kapal</legend>
                <label
                  v-for="k in daftarKapal"
                  :key="k"
                  class="flex cursor-pointer items-center gap-2.5 rounded-lg px-2 py-2 text-body-md transition-colors hover:bg-surface-container-low"
                >
                  <input
                    v-model="kapalDipilih"
                    type="checkbox"
                    :value="k"
                    class="accent-secondary"
                  />
                  {{ k }}
                </label>
              </fieldset>

              <button
                type="button"
                class="rounded-lg bg-surface-container-low py-2.5 text-label-lg text-secondary transition-colors hover:bg-surface-container-high lg:hidden"
                @click="resetFilter"
              >
                Reset filter
              </button>
            </div>
          </aside>

          <!-- Daftar jadwal -->
          <section class="flex min-w-0 flex-col gap-5 lg:col-span-8" :aria-busy="loading">
            <h1 class="flex flex-wrap items-center gap-2 text-headline-md text-primary">
              Jadwal Kapal Tersedia
              <span
                v-if="!loading && !errorMsg"
                class="rounded-full bg-surface-container px-2.5 py-0.5 text-label-md text-secondary"
                role="status"
                >{{ hasil.length }} jadwal</span
              >
            </h1>

            <!-- Sedang memuat -->
            <template v-if="loading">
              <p class="sr-only" role="status">Memuat jadwal</p>
              <div
                v-for="n in 3"
                :key="n"
                class="h-56 rounded-xl bg-surface-container motion-safe:animate-pulse"
                aria-hidden="true"
              ></div>
            </template>

            <!-- Gagal atau kosong -->
            <div v-else-if="errorMsg" class="kosong" role="alert">
              <span class="material-symbols-outlined text-error" aria-hidden="true">cloud_off</span>
              <p class="text-body-lg">{{ errorMsg }}</p>
              <button type="button" class="tombol" @click="muat">Coba lagi</button>
            </div>
            <div v-else-if="!hasil.length" class="kosong">
              <span class="material-symbols-outlined text-secondary" aria-hidden="true"
                >event_busy</span
              >
              <template v-if="adaFilter">
                <p class="text-body-lg">Tidak ada jadwal yang cocok dengan filtermu.</p>
                <button type="button" class="tombol" @click="resetFilter">Reset filter</button>
              </template>
              <template v-else-if="jadwal.length">
                <p class="text-body-lg">Tidak ada jadwal di tanggal ini.</p>
                <button type="button" class="tombol" @click="pilihTanggal('')">
                  Lihat semua tanggal
                </button>
              </template>
              <template v-else>
                <p class="text-body-lg">Belum ada jadwal untuk lintasan ini.</p>
                <button type="button" class="tombol" @click="formTerbuka = true">
                  Ubah pencarian
                </button>
              </template>
            </div>

            <!-- Kartu jadwal -->
            <template v-else>
              <article
                v-for="(s, i) in hasil"
                :key="s.id"
                class="group relative overflow-hidden rounded-xl bg-surface-container-lowest p-5 shadow-md ring-2 transition duration-300 hover:shadow-xl motion-safe:hover:-translate-y-0.5"
                :class="s.id === terpilihId ? 'ring-secondary' : 'ring-transparent'"
              >
                <p
                  v-if="i === 0 && urutan === 'awal'"
                  class="absolute top-0 right-0 rounded-bl-xl bg-secondary px-4 py-1.5 text-label-sm text-on-secondary uppercase max-sm:static max-sm:mb-4 max-sm:w-fit max-sm:rounded-lg"
                >
                  Berangkat paling awal
                </p>

                <div class="flex items-center gap-3">
                  <span
                    class="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-surface-container text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-on-primary"
                    aria-hidden="true"
                    ><span class="material-symbols-outlined">directions_boat</span></span
                  >
                  <div>
                    <h2 class="text-headline-sm text-primary">{{ s.ship.name }}</h2>
                    <p class="flex flex-wrap items-center gap-x-2 text-label-md">
                      <span class="text-on-surface-variant">{{ hariLengkap(s.departureAt) }}</span>
                      <span
                        class="flex items-center gap-1.5"
                        :class="
                          s.status === 'DELAYED' ? 'text-error' : 'text-on-tertiary-fixed-variant'
                        "
                      >
                        <span class="h-2 w-2 rounded-full bg-current" aria-hidden="true"></span>
                        {{ s.status === 'DELAYED' ? 'Tertunda' : 'Sesuai jadwal' }}
                      </span>
                    </p>
                  </div>
                </div>

                <div
                  class="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-xl bg-surface-container-low p-4 sm:gap-6"
                >
                  <div>
                    <p class="text-headline-lg text-primary">{{ jam(s.departureAt) }}</p>
                    <p class="text-label-lg">{{ s.route.origin.name }}</p>
                    <p class="text-body-sm text-on-surface-variant">{{ s.route.origin.city }}</p>
                  </div>
                  <div class="flex flex-col items-center gap-1 sm:w-48">
                    <span class="text-center text-label-md text-secondary">{{ durasi(s) }}</span>
                    <span class="flex w-full items-center gap-2 text-secondary" aria-hidden="true">
                      <span class="h-0.5 flex-1 bg-secondary/40 max-sm:hidden"></span>
                      <span class="material-symbols-outlined max-sm:mx-auto">sailing</span>
                      <span class="h-0.5 flex-1 bg-secondary/40 max-sm:hidden"></span>
                    </span>
                    <span class="text-center text-body-sm text-on-surface-variant">{{
                      s.route.transitVehicle ? 'Transit' : 'Langsung'
                    }}</span>
                  </div>
                  <div class="text-right">
                    <p class="text-headline-lg text-primary">{{ jam(s.arrivalAt) }}</p>
                    <p class="text-label-lg">{{ s.route.destination.name }}</p>
                    <p class="text-body-sm text-on-surface-variant">
                      {{ s.route.destination.city }}
                      <span
                        v-if="kunciTanggal(s.arrivalAt) !== kunciTanggal(s.departureAt)"
                        class="block"
                        >tiba {{ hariSingkat(s.arrivalAt) }}</span
                      >
                    </p>
                  </div>
                </div>

                <!-- Urutan perjalanan, hanya untuk jadwal yang transit -->
                <ol
                  v-if="ruas(s).length"
                  class="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5 px-1 text-body-sm text-on-surface-variant"
                  aria-label="Urutan perjalanan"
                >
                  <li
                    v-for="([ikon, teks, berangkat], n) in ruas(s)"
                    :key="n"
                    class="flex items-center gap-2"
                  >
                    <span v-if="n" class="flex text-outline max-sm:hidden" aria-hidden="true"
                      ><span class="material-symbols-outlined">chevron_right</span></span
                    >
                    <span class="material-symbols-outlined text-secondary" aria-hidden="true">{{
                      ikon
                    }}</span>
                    <span
                      >{{ teks }}
                      <b v-if="berangkat" class="font-semibold text-on-surface"
                        >pukul {{ berangkat }}</b
                      ></span
                    >
                  </li>
                </ol>

                <div class="mt-4 flex flex-wrap items-center justify-between gap-4">
                  <p
                    class="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-label-md"
                    :class="
                      cukup(s)
                        ? 'bg-surface-container text-on-surface'
                        : 'bg-error-container text-on-error-container'
                    "
                  >
                    <span class="material-symbols-outlined" aria-hidden="true">{{
                      barang ? 'scale' : 'airline_seat_recline_normal'
                    }}</span>
                    Sisa {{ angka(kuota(s)) }} {{ barang ? 'kg' : 'kursi' }}
                  </p>
                  <div class="flex items-center gap-4 max-sm:w-full max-sm:justify-between">
                    <!-- basePrice adalah tarif penumpang, jadi tidak ditampilkan untuk barang -->
                    <p
                      v-if="barang"
                      class="max-w-44 text-body-sm text-on-surface-variant sm:text-right"
                    >
                      Tarif dihitung dari berat dan ukuran barang
                    </p>
                    <p v-else class="text-label-md text-on-surface-variant sm:text-right">
                      Tarif per orang
                      <span class="block text-headline-md whitespace-nowrap text-primary">{{
                        rupiah(s.route.basePrice)
                      }}</span>
                    </p>
                    <button
                      type="button"
                      class="tombol"
                      :class="{ dipilih: s.id === terpilihId }"
                      :disabled="!cukup(s)"
                      :aria-pressed="s.id === terpilihId"
                      @click="terpilihId = s.id === terpilihId ? null : s.id"
                    >
                      {{
                        !cukup(s)
                          ? 'Kuota kurang'
                          : s.id === terpilihId
                            ? 'Terpilih'
                            : 'Pilih Jadwal'
                      }}
                    </button>
                  </div>
                </div>
              </article>
            </template>
          </section>
        </div>
      </div>
    </main>

    <!-- Jadwal terpilih -->
    <Transition name="naik">
      <aside
        v-if="terpilih"
        class="sticky bottom-0 z-30 bg-surface-container-lowest shadow-[0_-8px_24px_rgba(15,41,66,0.12)]"
        aria-label="Jadwal terpilih"
      >
        <div
          class="mx-auto flex max-w-6xl flex-col justify-between gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:px-6"
        >
          <div class="flex items-center gap-4">
            <span
              class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-surface-container text-primary max-sm:hidden"
              aria-hidden="true"
              ><span class="material-symbols-outlined">confirmation_number</span></span
            >
            <div>
              <p class="text-label-sm text-secondary uppercase">Jadwal terpilih</p>
              <p class="text-headline-sm text-primary">{{ terpilih.ship.name }}</p>
              <p class="text-body-md text-on-surface-variant">
                {{ hariSingkat(terpilih.departureAt) }}, {{ jam(terpilih.departureAt) }} WIB,
                {{ angka(jumlah) }} {{ satuan }}
              </p>
            </div>
          </div>
          <div class="flex items-center justify-between gap-3 sm:gap-6">
            <!-- Tarif barang dihitung di halaman booking, karena tergantung berat & ukuran -->
            <p v-if="!barang" class="text-label-md text-on-surface-variant sm:text-right">
              Perkiraan total
              <span class="block text-headline-md whitespace-nowrap text-primary">{{
                rupiah(terpilih.route.basePrice * jumlah)
              }}</span>
            </p>
            <router-link :to="tujuanBooking" class="tombol dipilih lanjut max-sm:ml-auto">
              Lanjut
              <span class="max-sm:sr-only">Isi Data {{ barang ? 'Barang' : 'Penumpang' }}</span>
              <span
                class="material-symbols-outlined transition-transform duration-200"
                aria-hidden="true"
                >arrow_forward</span
              >
            </router-link>
          </div>
        </div>
      </aside>
    </Transition>

    <AppFooter />
  </div>
</template>

<style scoped>
@reference '../../assets/main.css';

.halaman-hasil {
  --container-6xl: 88rem;
}
@media (min-width: 2200px) and (min-height: 1100px) {
  .halaman-hasil {
    --container-6xl: 104rem;
  }
}

.judul {
  @apply text-label-md text-on-surface-variant uppercase;
}
.tanggal {
  @apply flex min-w-32 flex-1 flex-col items-center gap-0.5 rounded-lg px-3 py-2 text-primary transition duration-200 hover:bg-surface-container-high focus-visible:outline-2 focus-visible:outline-secondary sm:max-w-44;
}
.tanggal[aria-pressed='true'] {
  @apply bg-primary text-on-primary shadow-md;
}
.tombol {
  @apply flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-label-lg whitespace-nowrap text-on-primary transition duration-200 hover:bg-secondary hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary active:scale-95 disabled:pointer-events-none disabled:opacity-50;
}
.tombol.dipilih {
  @apply bg-secondary hover:bg-primary;
}
.kosong {
  @apply flex flex-col items-center gap-4 rounded-xl bg-surface-container-lowest p-10 text-center shadow-sm;
}

@media (prefers-reduced-motion: no-preference) {
  .segarkan:hover .material-symbols-outlined {
    transform: rotate(180deg);
  }
  .lanjut:hover .material-symbols-outlined {
    transform: translateX(4px);
  }
  .naik-enter-active,
  .naik-leave-active {
    transition: transform 0.25s ease;
  }
  .naik-enter-from,
  .naik-leave-to {
    transform: translateY(100%);
  }
}
</style>
