<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import AdminLayout from '@/layouts/AdminLayout.vue'
import { getPayments, getScheduleOptions } from '@/services/adminService'
import { geserHari, isiPesanan, kota, labelBayar, metodeBayar, pesanError } from '@/utils/admin'
import { hariSingkat, jam, kunciTanggal, rupiah } from '@/utils/format'

/* ---------- 1. Filter. Semuanya dikerjakan server ---------- */
const hariIni = kunciTanggal(new Date())
const PERIODE = [
  { label: 'Hari ini', hari: 1 },
  { label: '7 hari', hari: 7 },
  { label: '30 hari', hari: 30 },
]
const STATUS = [
  { nilai: '', label: 'Semua' },
  { nilai: 'LUNAS', label: 'Lunas' },
  { nilai: 'MENUNGGU', label: 'Menunggu' },
  { nilai: 'BATAL', label: 'Tidak dibayar' },
]
const saring = reactive({ from: hariIni, to: hariIni, status: '', method: '', shipId: '', q: '' })
const halaman = ref(1)

const awalPeriode = (hari) => geserHari(hariIni, 1 - hari)
const periodeAktif = (hari) => saring.to === hariIni && saring.from === awalPeriode(hari)
const pakaiPeriode = (hari) => Object.assign(saring, { from: awalPeriode(hari), to: hariIni })
// Tanggal "sampai" ikut bergeser kalau "dari" melewatinya, begitu juga sebaliknya
function gantiTanggal(kolom, nilai) {
  if (!nilai) return
  saring[kolom] = nilai
  if (saring.from > saring.to) saring.from = saring.to = nilai
}

/* ---------- 2. Data ---------- */
const data = ref(null)
const kapal = ref([])
const memuat = ref(true)
const error = ref('')
let nomor = 0 // hanya jawaban dari permintaan terakhir yang dipakai

async function muat() {
  const ini = ++nomor
  memuat.value = true
  error.value = ''
  try {
    const hasil = (await getPayments({ ...saring, page: halaman.value })).data.data
    if (ini === nomor) data.value = hasil
  } catch (err) {
    if (ini === nomor) error.value = pesanError(err)
  } finally {
    if (ini === nomor) memuat.value = false
  }
}

const cari = ref('')
let tunda
watch(cari, (kata) => {
  clearTimeout(tunda)
  tunda = setTimeout(() => (saring.q = kata.trim()), 400) // tunggu selesai mengetik
})
onBeforeUnmount(() => clearTimeout(tunda))

watch(saring, () => {
  halaman.value = 1
  muat()
})
function pindah(ke) {
  halaman.value = ke
  muat()
}

onMounted(async () => {
  muat()
  try {
    kapal.value = (await getScheduleOptions()).data.data.ships
  } catch {
    // Hanya pilihan filter, daftar pembayaran tetap bisa dipakai
  }
})

const waktu = (iso) => `${hariSingkat(iso)}, ${jam(iso)} WIB`
const ringkasan = computed(() => data.value?.ringkasan)
</script>

<template>
  <AdminLayout>
    <div class="flex flex-col gap-space-lg">
      <!-- Judul & periode -->
      <section
        class="kartu flex flex-col justify-between gap-space-md p-space-lg xl:flex-row xl:items-center"
      >
        <div>
          <h1 class="text-headline-lg text-primary">Pembayaran</h1>
          <p class="text-body-md text-on-surface-variant">
            Pembayaran online tercatat otomatis, tunai dicatat petugas di loket.
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-space-sm">
          <div class="flex gap-1">
            <button
              v-for="p in PERIODE"
              :key="p.hari"
              type="button"
              class="tab"
              :aria-pressed="periodeAktif(p.hari)"
              @click="pakaiPeriode(p.hari)"
            >
              {{ p.label }}
            </button>
          </div>
          <div class="flex items-center gap-2 text-body-sm text-on-surface-variant">
            <input
              :value="saring.from"
              type="date"
              class="kolom px-2.5 py-2 text-label-md"
              aria-label="Dari tanggal"
              @change="gantiTanggal('from', $event.target.value)"
            />
            -
            <input
              :value="saring.to"
              type="date"
              class="kolom px-2.5 py-2 text-label-md"
              aria-label="Sampai tanggal"
              @change="gantiTanggal('to', $event.target.value)"
            />
          </div>
        </div>
      </section>

      <!-- Kartu ringkasan, mengikuti periode -->
      <section
        v-if="ringkasan"
        class="grid gap-space-md sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Ringkasan pembayaran"
      >
        <article class="kartu angka">
          <header>
            <h2>Tunai di Loket</h2>
            <span class="kotak-ikon"
              ><span class="ikon material-symbols-outlined" aria-hidden="true">payments</span></span
            >
          </header>
          <p class="nilai">{{ rupiah(ringkasan.tunai.total) }}</p>
          <footer>{{ ringkasan.tunai.jumlah }} pembayaran</footer>
        </article>
        <article class="kartu angka">
          <header>
            <h2>Online</h2>
            <span class="kotak-ikon"
              ><span class="ikon material-symbols-outlined" aria-hidden="true"
                >account_balance</span
              ></span
            >
          </header>
          <p class="nilai">{{ rupiah(ringkasan.online.total) }}</p>
          <footer>{{ ringkasan.online.jumlah }} pembayaran</footer>
        </article>
        <article class="kartu angka">
          <header>
            <h2>Menunggu</h2>
            <span class="kotak-ikon"
              ><span class="ikon material-symbols-outlined" aria-hidden="true"
                >pending_actions</span
              ></span
            >
          </header>
          <p class="nilai">{{ ringkasan.menunggu }} <small>transaksi</small></p>
          <footer>Pembayaran online belum selesai</footer>
        </article>
        <article class="kartu angka">
          <header>
            <h2>Tidak Dibayar</h2>
            <span class="kotak-ikon"
              ><span class="ikon material-symbols-outlined" aria-hidden="true">cancel</span></span
            >
          </header>
          <p class="nilai">{{ ringkasan.batal }} <small>transaksi</small></p>
          <footer>Waktu habis, gagal, atau dibatalkan</footer>
        </article>
      </section>

      <!-- Kas tunai tiap petugas -->
      <section
        v-if="ringkasan?.kasPetugas.length"
        class="kartu p-space-lg"
        aria-labelledby="judulKas"
      >
        <h2 id="judulKas" class="text-headline-sm text-primary">Kas Tunai per Petugas</h2>
        <p class="text-body-sm text-on-surface-variant">
          Cocokkan dengan uang di laci loket. Refund belum dikurangi dari angka ini.
        </p>
        <ul class="mt-space-md grid gap-space-sm sm:grid-cols-2 xl:grid-cols-3">
          <li
            v-for="(k, i) in ringkasan.kasPetugas"
            :key="i"
            class="flex items-center gap-3 rounded-lg bg-surface-container-low px-4 py-3"
          >
            <span class="ikon material-symbols-outlined text-secondary" aria-hidden="true"
              >point_of_sale</span
            >
            <span class="min-w-0 flex-1">
              <strong class="utama truncate">{{ k.petugas || 'Petugas tidak dikenal' }}</strong>
              <span class="kecil">{{ k.jumlah }} pembayaran</span>
            </span>
            <strong class="text-label-lg whitespace-nowrap text-primary">{{
              rupiah(k.amount)
            }}</strong>
          </li>
        </ul>
      </section>

      <!-- Filter -->
      <section
        class="kartu flex flex-col gap-space-sm p-space-md 2xl:flex-row 2xl:items-center 2xl:justify-between"
        aria-label="Filter pembayaran"
      >
        <div class="flex flex-wrap gap-1">
          <button
            v-for="s in STATUS"
            :key="s.nilai"
            type="button"
            class="tab"
            :aria-pressed="saring.status === s.nilai"
            @click="saring.status = s.nilai"
          >
            {{ s.label }}
          </button>
        </div>
        <div class="grid gap-space-sm sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto]">
          <label class="relative sm:col-span-2 lg:col-span-1 2xl:w-80">
            <span class="sr-only">Cari pembayaran</span>
            <span
              class="ikon material-symbols-outlined absolute top-1/2 left-3 -translate-y-1/2 text-on-surface-variant"
              aria-hidden="true"
              >search</span
            >
            <input
              v-model="cari"
              type="search"
              class="kolom w-full py-2.5 pr-4 pl-10 text-body-md"
              placeholder="Cari kode, pemesan, atau penumpang"
            />
          </label>
          <select v-model="saring.method" class="kolom pilih" aria-label="Metode">
            <option value="">Semua metode</option>
            <option value="ONLINE">Online</option>
            <option value="OFFLINE">Tunai di loket</option>
          </select>
          <select v-model="saring.shipId" class="kolom pilih" aria-label="Kapal">
            <option value="">Semua kapal</option>
            <option v-for="k in kapal" :key="k.id" :value="k.id">{{ k.name }}</option>
          </select>
        </div>
      </section>

      <!-- Tabel. Di HP & tablet tiap baris berubah jadi kartu -->
      <section class="kartu overflow-hidden" :aria-busy="memuat">
        <div v-if="error" class="kosong text-error" role="alert">
          <span class="material-symbols-outlined" aria-hidden="true">error</span>
          {{ error }}
          <button type="button" class="tombol muda" @click="muat">Coba lagi</button>
        </div>
        <p v-else-if="!data" class="kosong">Memuat pembayaran...</p>
        <p v-else-if="!data.items.length" class="kosong">
          <span class="material-symbols-outlined" aria-hidden="true">inbox</span>
          Tidak ada pembayaran di periode dan filter ini.
        </p>
        <template v-else>
          <table
            class="w-full text-left text-body-sm transition-opacity"
            :class="memuat && 'opacity-50'"
          >
            <thead>
              <tr class="bg-surface-container-low text-label-sm text-on-surface-variant uppercase">
                <th>Booking</th>
                <th>Pemesan</th>
                <th>Kapal & Rute</th>
                <th>Metode</th>
                <th class="text-right">Total</th>
                <th class="text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in data.items" :key="p.id">
                <td>
                  <strong class="utama whitespace-nowrap">{{ p.booking.code }}</strong>
                  <span class="kecil">{{
                    p.paidAt
                      ? `Dibayar ${waktu(p.paidAt)}`
                      : `Dipesan ${waktu(p.booking.createdAt)}`
                  }}</span>
                </td>
                <td>
                  <strong class="utama">{{ p.booking.user.name }}</strong>
                  <span class="kecil break-all">{{ p.booking.user.email }}</span>
                  <span class="kecil">{{ isiPesanan(p.booking) }}</span>
                </td>
                <td>
                  <strong class="utama text-secondary">{{ p.booking.schedule.ship.name }}</strong>
                  <span class="block">{{ kota(p.booking.schedule.route) }}</span>
                  <span class="kecil">{{ waktu(p.booking.schedule.departureAt) }}</span>
                </td>
                <td>
                  <strong class="utama">{{ metodeBayar(p) }}</strong>
                  <span v-if="p.petugas" class="kecil">Diterima {{ p.petugas }}</span>
                </td>
                <td class="lg:text-right">
                  <strong class="utama whitespace-nowrap">{{ rupiah(p.amount) }}</strong>
                </td>
                <td class="lg:text-center">
                  <span class="lencana" :class="labelBayar(p).warna">{{ labelBayar(p).teks }}</span>
                </td>
              </tr>
            </tbody>
          </table>
          <nav
            class="flex items-center justify-between gap-2 border-t border-surface-container px-space-md py-3 text-body-sm text-on-surface-variant"
            aria-label="Halaman"
          >
            <span
              >{{ data.pagination.total }} transaksi, halaman {{ data.pagination.page }} dari
              {{ data.pagination.totalPages }}</span
            >
            <span class="flex gap-1.5">
              <button
                type="button"
                class="aksi"
                :disabled="halaman <= 1 || memuat"
                @click="pindah(halaman - 1)"
              >
                Sebelumnya
              </button>
              <button
                type="button"
                class="aksi"
                :disabled="halaman >= data.pagination.totalPages || memuat"
                @click="pindah(halaman + 1)"
              >
                Berikutnya
              </button>
            </span>
          </nav>
        </template>
      </section>
    </div>
  </AdminLayout>
</template>

<style scoped>
@reference '../../assets/main.css';

.pilih {
  @apply cursor-pointer px-3 py-2.5 text-label-md;
}
</style>
