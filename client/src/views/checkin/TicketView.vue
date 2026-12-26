<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import QRCode from 'qrcode'
import AppFooter from '@/components/AppFooter.vue'
import AppHeader from '@/components/AppHeader.vue'
import AppLogo from '@/components/AppLogo.vue'
import { getTicket } from '@/services/ticketService'
import { angka, hariLengkap, jam } from '@/utils/format'
import { durasi, sebutanTempat } from '@/utils/pesanan'

const kode = useRoute().params.bookingCode

const tiket = ref(null)
const gambarQr = ref('')
const memuat = ref(true)
const error = ref('')

async function muat() {
  memuat.value = true
  error.value = ''
  try {
    const data = (await getTicket(kode)).data.data
    gambarQr.value = await QRCode.toDataURL(data.ticket.token, { width: 640, margin: 2 })
    tiket.value = data
  } catch (err) {
    error.value = err.response?.data?.message || 'E-ticket gagal dimuat. Pastikan server menyala.'
  } finally {
    memuat.value = false
  }
}
onMounted(muat)

const jadwal = computed(() => tiket.value.schedule)
const dipakai = computed(() => tiket.value.status === 'CHECKED_IN')
const kapalBatal = computed(() => jadwal.value.status === 'CANCELLED')
const cetak = () => window.print()
</script>

<template>
  <div class="halaman-tiket skala-layar flex min-h-screen flex-col bg-background text-on-surface">
    <AppHeader class="print:hidden" />

    <main class="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 print:p-0">
      <p v-if="memuat" class="py-20 text-center text-body-lg text-on-surface-variant" role="status">
        Memuat e-ticket...
      </p>

      <div
        v-else-if="error"
        class="flex flex-col items-center gap-4 rounded-xl bg-surface-container-lowest p-10 text-center shadow-sm"
      >
        <h1 class="text-headline-sm text-primary">{{ error }}</h1>
        <div class="flex flex-wrap justify-center gap-3">
          <button type="button" class="tombol" @click="muat">Coba lagi</button>
          <router-link :to="{ name: 'booking-history' }" class="tombol muda"
            >Riwayat Pesanan</router-link
          >
        </div>
      </div>

      <template v-else>
        <div class="mb-6 flex flex-wrap items-center justify-between gap-4 print:hidden">
          <div>
            <h1 class="text-headline-lg text-primary">E-Ticket</h1>
            <p class="text-body-md text-on-surface-variant">
              Tunjukkan kode QR ini ke petugas sebelum naik kapal.
            </p>
          </div>
          <div class="flex flex-wrap gap-3">
            <a
              v-if="!dipakai"
              :href="gambarQr"
              :download="`QR-${tiket.code}.png`"
              class="tombol muda"
            >
              <span class="material-symbols-outlined" aria-hidden="true">download</span>
              Simpan QR
            </a>
            <button type="button" class="tombol" @click="cetak">
              <span class="material-symbols-outlined" aria-hidden="true">print</span>
              Cetak
            </button>
          </div>
        </div>

        <p
          v-if="kapalBatal && !dipakai"
          class="mb-6 rounded-lg bg-error-container px-4 py-3 text-body-md text-on-error-container"
          role="alert"
        >
          Kapal ini batal berangkat. Ajukan refund 100% lewat
          <router-link :to="{ name: 'booking-history' }" class="underline"
            >Riwayat Pesanan</router-link
          >.
        </p>

        <article class="tiket flex flex-col rounded-xl shadow-md md:flex-row">
          <div class="flex min-w-0 flex-1 flex-col">
            <header
              class="kepala flex items-center justify-between gap-4 rounded-t-xl bg-primary px-5 py-4 text-on-primary sm:px-6 md:rounded-tr-none"
            >
              <span class="flex items-center gap-2.5 text-headline-sm">
                <AppLogo gelap class="h-8 w-8 shrink-0" />KapalKu
              </span>
              <span class="text-label-lg text-primary-fixed">{{ jadwal.ship.name }}</span>
            </header>

            <div class="flex flex-col gap-6 p-5 sm:p-6">
              <p class="text-label-lg text-secondary">{{ hariLengkap(jadwal.departureAt) }}</p>

              <div class="grid grid-cols-[1fr_auto_1fr] items-start gap-3">
                <div>
                  <p class="text-headline-lg text-primary">{{ jam(jadwal.departureAt) }}</p>
                  <p class="text-label-lg text-primary">{{ jadwal.route.origin.city }}</p>
                  <p class="text-body-sm text-on-surface-variant">{{ jadwal.route.origin.name }}</p>
                </div>
                <p class="pt-2 text-center text-label-md text-secondary">
                  {{ durasi(jadwal) }}
                  <span class="material-symbols-outlined block" aria-hidden="true"
                    >directions_boat</span
                  >
                </p>
                <div class="text-right">
                  <p class="text-headline-lg text-primary">{{ jam(jadwal.arrivalAt) }}</p>
                  <p class="text-label-lg text-primary">{{ jadwal.route.destination.city }}</p>
                  <p class="text-body-sm text-on-surface-variant">
                    {{ jadwal.route.destination.name }}
                  </p>
                </div>
              </div>
              <p v-if="jadwal.route.transitVehicle" class="text-body-md text-on-surface-variant">
                Rute ini transit naik
                {{ jadwal.route.transitVehicle === 'BUS' ? 'bus' : 'mobil' }}. Semua jam dalam WIB.
              </p>
              <p v-else class="text-body-md text-on-surface-variant">
                Kapal langsung tanpa transit. Semua jam dalam WIB.
              </p>

              <ul class="flex flex-col border-t border-outline-variant">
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
                  <span class="shrink-0 text-right">
                    <span class="block text-body-sm text-on-surface-variant">{{
                      sebutanTempat(tiket)
                    }}</span>
                    <strong class="text-headline-sm text-primary">{{ o.seatNumber }}</strong>
                  </span>
                </li>
                <li v-for="b in tiket.cargoItems" :key="`b${b.id}`" class="baris">
                  <strong class="min-w-0 text-label-lg break-words text-primary">{{
                    b.description
                  }}</strong>
                  <span class="shrink-0 text-label-lg">{{ angka(b.weightKg) }} kg</span>
                </li>
              </ul>
            </div>
          </div>

          <div class="sobekan" aria-hidden="true"></div>

          <div
            class="flex flex-col items-center justify-center gap-4 p-6 text-center md:w-80 md:shrink-0"
          >
            <div class="relative">
              <img
                :src="gambarQr"
                :alt="`Kode QR tiket ${tiket.code}`"
                class="w-56 max-w-full rounded-lg"
                :class="dipakai && 'opacity-10'"
              />
              <span
                v-if="dipakai"
                class="absolute inset-0 flex flex-col items-center justify-center text-on-tertiary-fixed-variant"
              >
                <span class="cek material-symbols-outlined" aria-hidden="true">check_circle</span>
                <strong class="text-label-lg">Sudah check-in</strong>
              </span>
            </div>
            <div>
              <p class="text-body-sm text-on-surface-variant">Kode booking</p>
              <p class="text-headline-sm text-primary">{{ tiket.code }}</p>
            </div>
            <p class="text-body-sm text-on-surface-variant">
              <template v-if="dipakai && tiket.ticket.usedAt">
                Dipakai {{ hariLengkap(tiket.ticket.usedAt) }} pukul
                {{ jam(tiket.ticket.usedAt) }} WIB.
              </template>
              <template v-else>
                Satu QR berlaku untuk semua isi pesanan dan hanya bisa dipakai sekali. Jangan
                bagikan ke orang lain.
              </template>
            </p>
          </div>
        </article>
      </template>
    </main>

    <AppFooter class="print:hidden" />
  </div>
</template>

<style scoped>
@reference '../../assets/main.css';

.tiket {
  @apply bg-surface-container-lowest;
}
.kepala {
  print-color-adjust: exact;
}
.baris {
  @apply flex items-center justify-between gap-4 border-b border-outline-variant py-3 last:border-b-0 last:pb-0;
}
/* Garis sobekan tiket dengan lekukan di kedua ujungnya */
.sobekan {
  position: relative;
  border: 0 dashed var(--color-outline-variant);
  border-top-width: 2px;
  margin: 0 1.25rem;
}
.sobekan::before,
.sobekan::after {
  content: '';
  position: absolute;
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 50%;
  background: var(--color-background);
  top: calc(-0.75rem - 1px);
}
.sobekan::before {
  left: -2rem;
}
.sobekan::after {
  right: -2rem;
}
@media (min-width: 48rem) {
  .sobekan {
    border-top-width: 0;
    border-left-width: 2px;
    margin: 1.25rem 0;
  }
  .sobekan::before,
  .sobekan::after {
    left: calc(-0.75rem - 1px);
    right: auto;
    top: -2rem;
  }
  .sobekan::after {
    top: auto;
    bottom: -2rem;
  }
}
.cek {
  font-size: 3.5rem;
}
.tombol {
  @apply flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-secondary px-5 py-3 text-label-lg text-on-secondary transition duration-200 hover:bg-primary hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary active:scale-95;
}
.tombol.muda {
  @apply bg-surface-container-high text-primary hover:bg-surface-container-highest hover:shadow-none;
}
</style>
