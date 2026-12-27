<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import GrafikPenjualan from '@/components/admin/GrafikPenjualan.vue'
import AdminLayout from '@/layouts/AdminLayout.vue'
import { getDashboard } from '@/services/adminService'
import { useRefundStore } from '@/stores/refund'
import {
  isiPesanan,
  kota,
  kursiTerisi,
  labelBayar,
  labelJadwal,
  metodeBayar,
  persen,
  pesanError,
} from '@/utils/admin'
import { angka, hariLengkap, hariSingkat, jam, rupiah } from '@/utils/format'

const refund = useRefundStore() // daftarnya dimuat oleh AdminLayout

/* ---------- 1. Data ---------- */
const data = ref(null)
const hari = ref(7) // panjang grafik penjualan
const memuat = ref(true)
const error = ref('')

async function muat() {
  const diminta = hari.value
  memuat.value = true
  error.value = ''
  try {
    const hasil = (await getDashboard(diminta)).data.data
    if (diminta === hari.value) data.value = hasil
  } catch (err) {
    if (diminta === hari.value) error.value = pesanError(err)
  } finally {
    if (diminta === hari.value) memuat.value = false
  }
}
watch(hari, muat)
onMounted(muat)

/* ---------- 2. Angka turunan ---------- */
const banding = computed(() => {
  const { uangMasuk, uangKemarin } = data.value
  if (!uangKemarin) return 'Kemarin belum ada uang masuk'
  const beda = Math.round(((uangMasuk.total - uangKemarin) / uangKemarin) * 100)
  return `${beda >= 0 ? 'Naik' : 'Turun'} ${Math.abs(beda)}% dari kemarin`
})

const jumlah = (daftar, ambil) => daftar.reduce((total, x) => total + ambil(x), 0)
const berlayar = (kapal) => kapal.schedules.filter((j) => j.status !== 'CANCELLED')
// Kursi terisi dan kapasitas kapal itu untuk semua keberangkatannya hari ini
const kursi = (kapal) => {
  const jalan = berlayar(kapal)
  return {
    trip: jalan.length,
    terisi: jumlah(jalan, (j) => kursiTerisi({ ...j, ship: kapal })),
    kapasitas: jalan.length * kapal.seatCapacity,
  }
}
const armada = computed(() => data.value.kapal.map((k) => ({ ...k, ...kursi(k) })))
const semua = computed(() => ({
  trip: jumlah(armada.value, (k) => k.trip),
  terisi: jumlah(armada.value, (k) => k.terisi),
  kapasitas: jumlah(armada.value, (k) => k.kapasitas),
}))
const terlaris = computed(() => Math.max(1, ...data.value.penjualan.perKapal.map((k) => k.total)))
</script>

<template>
  <AdminLayout>
    <div class="flex flex-col gap-space-lg">
      <!-- Judul -->
      <section
        class="kartu flex flex-col justify-between gap-space-md p-space-lg xl:flex-row xl:items-center"
      >
        <div>
          <h1 class="text-headline-lg text-primary">Dashboard Operasional</h1>
          <p class="text-body-md text-on-surface-variant">
            Penjualan dan keberangkatan hari ini, {{ hariLengkap(new Date()) }}.
          </p>
        </div>
        <div class="flex flex-col gap-space-sm sm:flex-row">
          <button type="button" class="tombol muda" :disabled="memuat" @click="muat">
            <span
              class="ikon material-symbols-outlined"
              :class="memuat && 'motion-safe:animate-spin'"
              aria-hidden="true"
              >sync</span
            >
            Muat ulang
          </button>
          <router-link :to="{ name: 'admin-schedule', query: { tambah: 1 } }" class="tombol">
            <span class="ikon material-symbols-outlined" aria-hidden="true">add_circle</span>
            Tambah Jadwal
          </router-link>
        </div>
      </section>

      <div v-if="error" class="kartu kosong text-error" role="alert">
        <span class="material-symbols-outlined" aria-hidden="true">error</span>
        {{ error }}
        <button type="button" class="tombol muda" @click="muat">Coba lagi</button>
      </div>
      <p v-else-if="!data" class="kartu kosong">Memuat dashboard...</p>

      <template v-if="data">
        <!-- Kartu ringkasan -->
        <section
          class="grid gap-space-md sm:grid-cols-2 xl:grid-cols-4"
          aria-label="Ringkasan hari ini"
        >
          <article class="kartu angka">
            <header>
              <h2>Uang Masuk Hari Ini</h2>
              <span class="kotak-ikon"
                ><span class="ikon material-symbols-outlined" aria-hidden="true"
                  >payments</span
                ></span
              >
            </header>
            <p class="nilai">{{ rupiah(data.uangMasuk.total) }}</p>
            <footer>{{ data.uangMasuk.jumlah }} pembayaran. {{ banding }}</footer>
          </article>
          <article class="kartu angka">
            <header>
              <h2>Penumpang Hari Ini</h2>
              <span class="kotak-ikon"
                ><span class="ikon material-symbols-outlined" aria-hidden="true">group</span></span
              >
            </header>
            <p class="nilai">{{ angka(data.penumpang.total) }} <small>orang</small></p>
            <footer>{{ angka(data.penumpang.sudahNaik) }} sudah check-in</footer>
          </article>
          <article class="kartu angka">
            <header>
              <h2>Kursi Terisi Hari Ini</h2>
              <span class="kotak-ikon"
                ><span class="ikon material-symbols-outlined" aria-hidden="true"
                  >directions_boat</span
                ></span
              >
            </header>
            <p class="nilai">{{ persen(semua.terisi, semua.kapasitas) }}%</p>
            <footer>
              {{ angka(semua.terisi) }} dari {{ angka(semua.kapasitas) }} kursi,
              {{ semua.trip }} keberangkatan
            </footer>
          </article>
          <article class="kartu angka">
            <header>
              <h2>Belum Dibayar</h2>
              <span class="kotak-ikon"
                ><span class="ikon material-symbols-outlined" aria-hidden="true"
                  >pending_actions</span
                ></span
              >
            </header>
            <p class="nilai">{{ data.belumBayar.jumlah }} <small>pesanan</small></p>
            <footer>Senilai {{ rupiah(data.belumBayar.total) }}</footer>
          </article>
        </section>

        <router-link
          v-if="refund.menunggu.length"
          :to="{ name: 'admin-refund' }"
          class="group flex items-center gap-3 rounded-xl bg-error-container px-space-lg py-space-md text-label-lg text-on-error-container transition duration-200 hover:shadow-md"
        >
          <span class="ikon material-symbols-outlined" aria-hidden="true">currency_exchange</span>
          <span class="flex-1">{{ refund.menunggu.length }} refund menunggu keputusanmu</span>
          <span
            class="ikon material-symbols-outlined transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
            >arrow_forward</span
          >
        </router-link>

        <!-- Penjualan -->
        <div class="grid gap-space-lg xl:grid-cols-3">
          <section class="kartu p-space-lg xl:col-span-2" aria-labelledby="judulJual">
            <div class="mb-space-md flex flex-wrap items-start justify-between gap-space-sm">
              <div>
                <h2 id="judulJual" class="text-headline-sm text-primary">Penjualan</h2>
                <p class="text-body-sm text-on-surface-variant">
                  {{ hariSingkat(data.penjualan.dari) }} sampai
                  {{ hariSingkat(data.penjualan.sampai) }}
                </p>
              </div>
              <div class="flex gap-1">
                <button
                  v-for="h in [7, 30]"
                  :key="h"
                  type="button"
                  class="tab"
                  :aria-pressed="hari === h"
                  @click="hari = h"
                >
                  {{ h }} hari
                </button>
              </div>
            </div>
            <GrafikPenjualan
              :harian="data.penjualan.harian"
              class="transition-opacity"
              :class="memuat && 'opacity-50'"
            />
          </section>

          <section class="kartu flex flex-col p-space-lg" aria-labelledby="judulKapal">
            <h2 id="judulKapal" class="text-headline-sm text-primary">Penjualan per Kapal</h2>
            <p class="text-body-sm text-on-surface-variant">
              {{ data.penjualan.harian.length }} hari terakhir
            </p>
            <ul class="my-space-md flex flex-1 flex-col justify-center gap-space-md">
              <li v-for="k in data.penjualan.perKapal" :key="k.kapal">
                <div class="flex items-baseline justify-between gap-2">
                  <span class="text-label-lg text-primary">{{ k.kapal }}</span>
                  <span class="text-label-lg whitespace-nowrap">{{ rupiah(k.total) }}</span>
                </div>
                <span class="jalur"
                  ><span :style="{ width: `${(k.total / terlaris) * 100}%` }"></span
                ></span>
                <span class="kecil">{{ k.pesanan }} pesanan</span>
              </li>
            </ul>
            <dl class="rekap">
              <div>
                <dt>Total uang masuk</dt>
                <dd>{{ rupiah(data.penjualan.total) }}</dd>
              </div>
              <div>
                <dt>Refund disetujui</dt>
                <dd>- {{ rupiah(data.penjualan.refund) }}</dd>
              </div>
              <div class="border-t border-surface-container-high pt-2">
                <dt>Bersih</dt>
                <dd class="text-headline-sm">
                  {{ rupiah(data.penjualan.total - data.penjualan.refund) }}
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <!-- Keberangkatan hari ini -->
        <section aria-labelledby="judulArmada">
          <div class="mb-space-md flex items-center justify-between gap-space-sm">
            <h2 id="judulArmada" class="text-headline-sm text-primary">Keberangkatan Hari Ini</h2>
            <router-link :to="{ name: 'admin-schedule' }" class="tautan">Kelola jadwal</router-link>
          </div>
          <div class="grid gap-space-md md:grid-cols-2 2xl:grid-cols-4">
            <article
              v-for="k in armada"
              :key="k.id"
              class="kartu flex flex-col p-space-lg transition duration-200 hover:shadow-md motion-safe:hover:-translate-y-0.5"
            >
              <div class="flex items-center justify-between gap-2">
                <h3 class="text-label-lg text-secondary">{{ k.name }}</h3>
                <span class="text-body-sm text-on-surface-variant">{{ k.trip }} jadwal</span>
              </div>
              <template v-if="k.trip">
                <span class="jalur"
                  ><span :style="{ width: `${persen(k.terisi, k.kapasitas)}%` }"></span
                ></span>
                <span class="kecil"
                  >{{ angka(k.terisi) }} dari {{ angka(k.kapasitas) }} kursi terisi</span
                >
              </template>
              <p v-if="!k.schedules.length" class="kecil mt-2">Tidak berlayar hari ini.</p>
              <ul class="mt-3 flex flex-col gap-2">
                <li
                  v-for="j in k.schedules"
                  :key="j.id"
                  class="flex items-center justify-between gap-2 text-body-sm"
                >
                  <span class="min-w-0">
                    <strong class="text-primary">{{ jam(j.departureAt) }}</strong>
                    ke {{ j.route.destination.city }}
                  </span>
                  <span class="lencana" :class="labelJadwal(j).warna">{{
                    labelJadwal(j).teks
                  }}</span>
                </li>
              </ul>
            </article>
          </div>
        </section>

        <!-- Pembayaran terbaru -->
        <section class="kartu overflow-hidden" aria-labelledby="judulTerbaru">
          <div class="flex items-center justify-between gap-space-sm px-space-lg py-space-md">
            <h2 id="judulTerbaru" class="text-headline-sm text-primary">Pembayaran Terbaru</h2>
            <router-link :to="{ name: 'admin-payment' }" class="tautan">Lihat semua</router-link>
          </div>
          <p v-if="!data.terbaru.length" class="kosong">
            <span class="material-symbols-outlined" aria-hidden="true">inbox</span>
            Belum ada pesanan yang dibayar.
          </p>
          <table v-else class="w-full text-left text-body-sm">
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
              <tr v-for="p in data.terbaru" :key="p.id">
                <td>
                  <strong class="utama whitespace-nowrap">{{ p.booking.code }}</strong>
                  <span class="kecil">{{ hariSingkat(p.paidAt) }}, {{ jam(p.paidAt) }} WIB</span>
                </td>
                <td>
                  <strong class="utama">{{ p.booking.user.name }}</strong>
                  <span class="kecil">{{ isiPesanan(p.booking) }}</span>
                </td>
                <td>
                  <strong class="utama text-secondary">{{ p.booking.schedule.ship.name }}</strong>
                  <span class="kecil">{{ kota(p.booking.schedule.route) }}</span>
                </td>
                <td>{{ metodeBayar(p) }}</td>
                <td class="lg:text-right">
                  <strong class="utama whitespace-nowrap">{{ rupiah(p.amount) }}</strong>
                </td>
                <td class="lg:text-center">
                  <span class="lencana" :class="labelBayar(p).warna">{{ labelBayar(p).teks }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </section>
      </template>
    </div>
  </AdminLayout>
</template>

<style scoped>
@reference '../../assets/main.css';

.tautan {
  @apply text-label-lg whitespace-nowrap text-secondary underline-offset-4 transition-colors hover:text-primary hover:underline;
}
.rekap {
  @apply flex flex-col gap-2 rounded-lg bg-surface-container-low p-space-md text-body-sm;
}
.rekap div {
  @apply flex items-baseline justify-between gap-2;
}
.rekap dt {
  @apply text-on-surface-variant;
}
.rekap dd {
  @apply font-semibold whitespace-nowrap text-primary;
}
</style>
