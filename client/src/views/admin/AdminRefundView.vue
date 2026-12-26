<script setup>
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import AdminLayout from '@/layouts/AdminLayout.vue'
import { useRefundStore } from '@/stores/refund'
import { angka, hariSingkat, jam, rupiah } from '@/utils/format'

const store = useRefundStore() // daftarnya dimuat oleh AdminLayout

const STATUS = {
  REQUESTED: { teks: 'Menunggu', warna: 'bg-error-container text-on-error-container' },
  APPROVED: { teks: 'Disetujui', warna: 'bg-tertiary-fixed text-on-tertiary-fixed' },
  REJECTED: { teks: 'Ditolak', warna: 'bg-surface-container-high text-on-surface-variant' },
}

/* ---------- 1. Ringkasan, tab, dan pencarian ---------- */
const jumlahkan = (daftar) => daftar.reduce((total, r) => total + r.amount, 0)
const berstatus = (status) => store.daftar.filter((r) => r.status === status)
const disetujui = computed(() => berstatus('APPROVED'))
const ditolak = computed(() => berstatus('REJECTED'))

const tab = ref('REQUESTED')
const tabs = computed(() => [
  { nilai: 'REQUESTED', label: 'Menunggu', jumlah: store.menunggu.length },
  { nilai: 'APPROVED', label: 'Disetujui', jumlah: disetujui.value.length },
  { nilai: 'REJECTED', label: 'Ditolak', jumlah: ditolak.value.length },
  { nilai: 'SEMUA', label: 'Semua', jumlah: store.daftar.length },
])

const cari = ref('')
const kapal = ref('')
const daftarKapal = computed(() =>
  [...new Set(store.daftar.map((r) => r.booking.schedule.ship.name))].sort(),
)

const tampil = computed(() => {
  const kata = cari.value.trim().toLowerCase()
  const hasil = store.daftar.filter(
    ({ status, booking: b }) =>
      (tab.value === 'SEMUA' || status === tab.value) &&
      (!kapal.value || b.schedule.ship.name === kapal.value) &&
      `${b.code} ${b.user.name} ${b.user.email}`.toLowerCase().includes(kata),
  )
  // Antrean dimulai dari yang paling lama menunggu
  return tab.value === 'REQUESTED' ? hasil.reverse() : hasil
})

const rute = ({ route }) => `${route.origin.city} → ${route.destination.city}`
const waktu = (iso) => `${hariSingkat(iso)}, ${jam(iso)} WIB`
const persen = (r) => Math.round((r.amount / r.booking.totalPrice) * 100)
const metode = ({ payment: p }) =>
  !p ? '-' : p.method === 'OFFLINE' ? 'Tunai di loket' : `Online (${p.provider || 'gateway'})`

/* ---------- 2. Jendela detail dan keputusan ---------- */
const jendela = ref(null)
const dipilih = ref(null)
const aksi = ref('') // APPROVED | REJECTED | '' (lihat detail saja)
const memproses = ref(false)

async function buka(refund, pilihan = '') {
  dipilih.value = refund
  aksi.value = pilihan
  await nextTick()
  jendela.value.showModal()
}
const tutup = () => jendela.value.close()

async function putuskan() {
  if (memproses.value) return
  memproses.value = true
  const { id, amount, booking } = dipilih.value
  const setuju = aksi.value === 'APPROVED'
  try {
    await store.putuskan(id, aksi.value)
    beritahu(
      setuju ? 'Refund disetujui' : 'Refund ditolak',
      `${booking.code}, ${booking.user.name}, ${rupiah(amount)}`,
    )
  } catch (err) {
    beritahu(
      'Gagal diproses',
      err.response?.data?.message || 'Tidak bisa terhubung ke server',
      true,
    )
    // Sudah diputuskan admin lain: ambil status terbarunya
    if (err.response?.status === 409) store.muat()
  } finally {
    memproses.value = false
    tutup()
  }
}

/* ---------- 3. Pemberitahuan di pojok bawah ---------- */
const pesan = ref(null)
let waktuPesan
function beritahu(judul, isi, gagal = false) {
  pesan.value = { judul, isi, gagal }
  clearTimeout(waktuPesan)
  waktuPesan = setTimeout(() => (pesan.value = null), 5000)
}
onBeforeUnmount(() => clearTimeout(waktuPesan))
</script>

<template>
  <AdminLayout>
    <div class="flex flex-col gap-space-lg">
      <!-- Judul & pencarian -->
      <section
        class="kartu flex flex-col justify-between gap-space-md p-space-lg xl:flex-row xl:items-center"
      >
        <div>
          <h1 class="text-headline-lg text-primary">Persetujuan Refund</h1>
          <p class="text-body-md text-on-surface-variant">
            Periksa pesanan lunas yang dibatalkan, lalu setujui atau tolak pengembalian dananya.
          </p>
        </div>
        <div class="flex flex-col gap-space-sm sm:flex-row">
          <label class="relative flex-1 xl:w-80">
            <span class="sr-only">Cari refund</span>
            <span
              class="ikon material-symbols-outlined absolute top-1/2 left-3 -translate-y-1/2 text-on-surface-variant"
              aria-hidden="true"
              >search</span
            >
            <input
              v-model="cari"
              type="search"
              class="kolom w-full py-2.5 pr-4 pl-10 text-body-md"
              placeholder="Cari kode, nama, atau email"
            />
          </label>
          <button type="button" class="tombol muda" :disabled="store.memuat" @click="store.muat()">
            <span
              class="ikon material-symbols-outlined"
              :class="store.memuat && 'motion-safe:animate-spin'"
              aria-hidden="true"
              >sync</span
            >
            Muat ulang
          </button>
        </div>
      </section>

      <!-- Kartu ringkasan -->
      <section
        class="grid gap-space-md sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Ringkasan refund"
      >
        <article class="kartu angka">
          <header>
            <h2>Menunggu Keputusan</h2>
            <span class="kotak-ikon bg-error-container text-on-error-container"
              ><span class="ikon material-symbols-outlined" aria-hidden="true"
                >pending_actions</span
              ></span
            >
          </header>
          <p class="nilai text-error">{{ store.menunggu.length }} <small>refund</small></p>
          <footer class="bg-error-container/40 text-on-error-container">
            {{ store.menunggu.length ? 'Pemesan sedang menunggu' : 'Semua sudah diputuskan' }}
          </footer>
        </article>
        <article class="kartu angka">
          <header>
            <h2>Dana Menunggu</h2>
            <span class="kotak-ikon"
              ><span class="ikon material-symbols-outlined" aria-hidden="true"
                >account_balance_wallet</span
              ></span
            >
          </header>
          <p class="nilai">{{ rupiah(jumlahkan(store.menunggu)) }}</p>
          <footer>Total kalau semua disetujui</footer>
        </article>
        <article class="kartu angka">
          <header>
            <h2>Dana Disetujui</h2>
            <span class="kotak-ikon"
              ><span class="ikon material-symbols-outlined" aria-hidden="true">verified</span></span
            >
          </header>
          <p class="nilai">{{ rupiah(jumlahkan(disetujui)) }}</p>
          <footer>Dari {{ disetujui.length }} refund</footer>
        </article>
        <article class="kartu angka">
          <header>
            <h2>Ditolak</h2>
            <span class="kotak-ikon"
              ><span class="ikon material-symbols-outlined" aria-hidden="true">cancel</span></span
            >
          </header>
          <p class="nilai">{{ ditolak.length }} <small>refund</small></p>
          <footer>Senilai {{ rupiah(jumlahkan(ditolak)) }}</footer>
        </article>
      </section>

      <!-- Tab & filter kapal -->
      <section
        class="kartu flex flex-col gap-space-sm p-2 md:flex-row md:items-center md:justify-between"
      >
        <div class="flex flex-wrap gap-1">
          <button
            v-for="t in tabs"
            :key="t.nilai"
            type="button"
            class="tab"
            :aria-pressed="tab === t.nilai"
            @click="tab = t.nilai"
          >
            {{ t.label }} ({{ t.jumlah }})
          </button>
        </div>
        <label class="flex items-center gap-2 px-2 text-body-sm text-on-surface-variant">
          Kapal
          <select v-model="kapal" class="kolom flex-1 cursor-pointer px-2.5 py-2 text-label-md">
            <option value="">Semua kapal</option>
            <option v-for="k in daftarKapal" :key="k">{{ k }}</option>
          </select>
        </label>
      </section>

      <!-- Tabel. Di HP & tablet tiap baris berubah jadi kartu -->
      <section class="kartu overflow-hidden">
        <div v-if="store.error" class="kosong text-error" role="alert">
          <span class="material-symbols-outlined" aria-hidden="true">error</span>
          {{ store.error }}
          <button type="button" class="tombol muda" @click="store.muat()">Coba lagi</button>
        </div>
        <p v-else-if="store.memuat && !store.daftar.length" class="kosong">Memuat refund...</p>
        <p v-else-if="!tampil.length" class="kosong">
          <span class="material-symbols-outlined" aria-hidden="true">inbox</span>
          {{
            cari || kapal
              ? 'Tidak ada refund yang cocok dengan pencarianmu.'
              : tab === 'REQUESTED'
                ? 'Tidak ada refund yang menunggu keputusan.'
                : 'Belum ada refund di sini.'
          }}
        </p>
        <table v-else class="w-full text-left text-body-sm">
          <thead>
            <tr class="bg-surface-container-low text-label-sm text-on-surface-variant uppercase">
              <th>Booking</th>
              <th>Pemesan</th>
              <th>Kapal & Rute</th>
              <th>Alasan</th>
              <th class="text-right">Dana Kembali</th>
              <th class="text-center">Status</th>
              <th class="text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in tampil" :key="r.id">
              <td>
                <strong class="utama whitespace-nowrap">{{ r.booking.code }}</strong>
                <span class="kecil">Diajukan {{ waktu(r.createdAt) }}</span>
              </td>
              <td>
                <strong class="utama">{{ r.booking.user.name }}</strong>
                <span class="kecil break-all">{{ r.booking.user.email }}</span>
              </td>
              <td>
                <strong class="utama text-secondary">{{ r.booking.schedule.ship.name }}</strong>
                <span class="block">{{ rute(r.booking.schedule) }}</span>
                <span class="kecil">{{ waktu(r.booking.schedule.departureAt) }}</span>
              </td>
              <td class="alasan">{{ r.reason }}</td>
              <td class="lg:text-right">
                <strong class="utama whitespace-nowrap">{{ rupiah(r.amount) }}</strong>
                <span class="kecil">{{ persen(r) }}% dari {{ rupiah(r.booking.totalPrice) }}</span>
              </td>
              <td class="lg:text-center">
                <span
                  class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-label-sm"
                  :class="STATUS[r.status].warna"
                >
                  <span
                    v-if="r.status === 'REQUESTED'"
                    class="h-1.5 w-1.5 shrink-0 rounded-full bg-error motion-safe:animate-pulse"
                  ></span>
                  {{ STATUS[r.status].teks }}
                </span>
              </td>
              <td>
                <div class="flex gap-1.5 lg:justify-center">
                  <template v-if="r.status === 'REQUESTED'">
                    <button
                      type="button"
                      class="aksi setuju"
                      title="Setujui refund"
                      :aria-label="`Setujui refund ${r.booking.code}`"
                      @click="buka(r, 'APPROVED')"
                    >
                      <span class="ikon material-symbols-outlined" aria-hidden="true"
                        >verified</span
                      >
                      <span class="lg:hidden">Setujui</span>
                    </button>
                    <button
                      type="button"
                      class="aksi tolak"
                      title="Tolak refund"
                      :aria-label="`Tolak refund ${r.booking.code}`"
                      @click="buka(r, 'REJECTED')"
                    >
                      <span class="ikon material-symbols-outlined" aria-hidden="true">cancel</span>
                      <span class="lg:hidden">Tolak</span>
                    </button>
                  </template>
                  <button
                    v-else
                    type="button"
                    class="aksi"
                    :aria-label="`Lihat detail refund ${r.booking.code}`"
                    @click="buka(r)"
                  >
                    Detail
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>

    <!-- Detail & konfirmasi -->
    <dialog
      ref="jendela"
      class="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-2xl bg-surface-container-lowest text-on-surface shadow-xl backdrop:bg-primary/60 backdrop:backdrop-blur-sm"
      aria-labelledby="judulRefund"
      @click.self="tutup"
      @close="dipilih = null"
    >
      <template v-if="dipilih">
        <header class="flex items-center gap-3 bg-primary p-space-md text-on-primary">
          <span class="material-symbols-outlined text-secondary-fixed" aria-hidden="true"
            >currency_exchange</span
          >
          <div class="flex-1">
            <h2 id="judulRefund" class="text-headline-sm">
              {{
                { APPROVED: 'Setujui refund ini?', REJECTED: 'Tolak refund ini?' }[aksi] ||
                `Refund ${STATUS[dipilih.status].teks.toLowerCase()}`
              }}
            </h2>
            <p class="text-body-sm text-primary-fixed-dim">
              Kode booking {{ dipilih.booking.code }}
            </p>
          </div>
          <button type="button" class="tutup" aria-label="Tutup" @click="tutup">
            <span class="ikon material-symbols-outlined" aria-hidden="true">close</span>
          </button>
        </header>

        <div class="flex flex-col gap-space-md p-space-lg">
          <dl class="rincian">
            <div>
              <dt>Pemesan</dt>
              <dd>{{ dipilih.booking.user.name }}</dd>
              <dd class="kecil break-all">{{ dipilih.booking.user.email }}</dd>
              <dd v-if="dipilih.booking.user.phone" class="kecil">
                {{ dipilih.booking.user.phone }}
              </dd>
            </div>
            <div>
              <dt>Dana kembali</dt>
              <dd class="text-headline-sm text-secondary">{{ rupiah(dipilih.amount) }}</dd>
              <dd class="kecil">
                {{ persen(dipilih) }}% dari {{ rupiah(dipilih.booking.totalPrice) }}
              </dd>
            </div>
            <div>
              <dt>Jadwal</dt>
              <dd>{{ dipilih.booking.schedule.ship.name }}</dd>
              <dd class="kecil">{{ rute(dipilih.booking.schedule) }}</dd>
              <dd class="kecil">{{ waktu(dipilih.booking.schedule.departureAt) }}</dd>
            </div>
            <div>
              <dt>Pembayaran</dt>
              <dd>{{ metode(dipilih.booking) }}</dd>
              <dd v-if="dipilih.booking.payment?.paidAt" class="kecil">
                {{ waktu(dipilih.booking.payment.paidAt) }}
              </dd>
            </div>
            <div class="sm:col-span-2">
              <dt>{{ dipilih.booking.type === 'BARANG' ? 'Barang' : 'Penumpang' }}</dt>
              <dd v-for="(p, i) in dipilih.booking.passengers" :key="`p${i}`">
                {{ p.name }}, tempat {{ p.seatNumber }}
              </dd>
              <dd v-for="(b, i) in dipilih.booking.cargoItems" :key="`b${i}`">
                {{ b.description }}, {{ angka(b.weightKg) }} kg
              </dd>
            </div>
            <div class="sm:col-span-2">
              <dt>Alasan pembatalan</dt>
              <dd class="break-words">{{ dipilih.reason }}</dd>
            </div>
          </dl>

          <p
            v-if="aksi"
            class="rounded-lg px-4 py-3 text-body-md"
            :class="
              aksi === 'APPROVED'
                ? 'bg-secondary-fixed text-on-secondary-fixed'
                : 'bg-error-container text-on-error-container'
            "
          >
            {{
              aksi === 'APPROVED'
                ? 'Aplikasi hanya mencatat persetujuan, uangnya tidak dikirim otomatis.'
                : 'Pesanan tetap batal, kursinya sudah dilepas, dan pemesan tidak menerima uang kembali.'
            }}
            Keputusan ini tidak bisa diubah lagi.
          </p>

          <div class="flex flex-col-reverse gap-space-sm sm:flex-row sm:justify-end">
            <button type="button" class="tombol muda" :disabled="memproses" @click="tutup">
              {{ aksi ? 'Kembali' : 'Tutup' }}
            </button>
            <button
              v-if="aksi"
              type="button"
              class="tombol"
              :class="aksi === 'REJECTED' && 'bahaya'"
              :disabled="memproses"
              @click="putuskan"
            >
              {{
                memproses
                  ? 'Memproses...'
                  : aksi === 'APPROVED'
                    ? `Setujui ${rupiah(dipilih.amount)}`
                    : 'Ya, tolak refund'
              }}
            </button>
          </div>
        </div>
      </template>
    </dialog>

    <!-- Pemberitahuan -->
    <div class="fixed right-4 bottom-4 left-4 z-50 sm:left-auto" role="status">
      <Transition name="pesan">
        <div
          v-if="pesan"
          class="flex items-center gap-3 rounded-xl bg-primary px-4 py-3 text-on-primary shadow-xl"
        >
          <span
            class="material-symbols-outlined"
            :class="pesan.gagal ? 'text-error-container' : 'text-tertiary-fixed'"
            aria-hidden="true"
            >{{ pesan.gagal ? 'error' : 'check_circle' }}</span
          >
          <div>
            <p class="text-label-lg">{{ pesan.judul }}</p>
            <p class="text-body-sm text-primary-fixed-dim">{{ pesan.isi }}</p>
          </div>
        </div>
      </Transition>
    </div>
  </AdminLayout>
</template>

<style scoped>
@reference '../../assets/main.css';

.ikon {
  font-size: 20px;
}
.kartu {
  @apply rounded-xl bg-surface-container-lowest shadow-sm;
}
.kolom {
  @apply rounded-lg bg-surface-container-low text-on-surface ring-1 ring-transparent transition duration-200 placeholder:text-outline hover:ring-secondary-container focus:outline-2 focus:outline-secondary;
}

.angka {
  @apply flex flex-col justify-between overflow-hidden transition duration-200 hover:shadow-md motion-safe:hover:-translate-y-0.5;
}
.angka header {
  @apply flex items-center justify-between gap-2 px-space-lg pt-space-md;
}
.angka h2 {
  @apply text-label-sm text-on-surface-variant uppercase;
}
.kotak-ikon {
  @apply flex h-9 w-9 shrink-0 items-center justify-center rounded-lg;
}
.kotak-ikon:not(.bg-error-container) {
  @apply bg-surface-container-low text-secondary;
}
.nilai {
  @apply px-space-lg py-space-sm text-headline-lg whitespace-nowrap;
}
.nilai:not(.text-error) {
  @apply text-primary;
}
.nilai small {
  @apply text-headline-sm;
}
.angka footer {
  @apply px-space-lg py-2 text-label-md;
}
.angka footer:not(.text-on-error-container) {
  @apply bg-surface-container-low/50 text-on-surface-variant;
}

.tab {
  @apply cursor-pointer rounded-lg px-3 py-2 text-label-md text-on-surface-variant transition duration-200 hover:bg-surface-container-high aria-pressed:bg-primary aria-pressed:text-on-primary;
}
.kosong {
  @apply flex flex-col items-center gap-3 px-6 py-16 text-center text-body-lg;
}

.utama {
  @apply block text-label-lg;
}
.utama:not(.text-secondary) {
  @apply text-primary;
}
.kecil {
  @apply block text-body-sm font-normal text-on-surface-variant;
}
.alasan {
  overflow-wrap: anywhere;
}
th {
  @apply px-3 py-3;
}
td {
  @apply px-3 py-3.5 align-top;
}
tbody tr {
  @apply transition-colors hover:bg-surface-container-low/60;
}
tbody tr + tr {
  @apply border-t border-surface-container;
}
@media (max-width: 1023px) {
  thead {
    @apply sr-only;
  }
  tbody tr {
    @apply grid grid-cols-1 gap-3 p-4 sm:grid-cols-2;
  }
  td {
    @apply p-0;
  }
}

.aksi {
  @apply flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-surface-container-high px-3 py-2 text-label-md text-primary transition duration-200 hover:bg-surface-container-highest active:scale-95;
}
.aksi.setuju {
  @apply bg-secondary text-on-secondary hover:bg-primary hover:shadow-md lg:px-2;
}
.aksi.tolak {
  @apply text-error hover:bg-error-container hover:text-on-error-container lg:px-2;
}
.tombol {
  @apply flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-secondary px-5 py-2.5 text-label-lg whitespace-nowrap text-on-secondary transition duration-200 hover:bg-primary hover:shadow-lg active:scale-95 disabled:pointer-events-none disabled:opacity-50;
}
.tombol.muda {
  @apply bg-surface-container-high text-primary hover:bg-surface-container-highest hover:shadow-none;
}
.tombol.bahaya {
  @apply bg-error text-on-error hover:bg-on-error-container;
}
.tutup {
  @apply flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-primary-fixed-dim transition-colors hover:bg-primary-container hover:text-on-primary;
}
button:focus-visible {
  outline: 2px solid var(--color-secondary);
  outline-offset: 2px;
}

.rincian {
  @apply grid gap-space-md rounded-lg bg-surface-container-low p-space-md sm:grid-cols-2;
}
.rincian dt {
  @apply text-label-md text-on-surface-variant;
}
.rincian dd:not(.kecil, .text-headline-sm) {
  @apply text-label-lg text-primary;
}

dialog[open] {
  animation: kapalku-fade-in 0.2s ease-out;
}
.pesan-enter-active,
.pesan-leave-active {
  transition:
    opacity 0.25s,
    transform 0.25s;
}
.pesan-enter-from,
.pesan-leave-to {
  opacity: 0;
  transform: translateY(12px);
}
</style>
