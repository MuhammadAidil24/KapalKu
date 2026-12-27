<script setup>
import { computed } from 'vue'
import AppFooter from '@/components/AppFooter.vue'
import AppHeader from '@/components/AppHeader.vue'
import { hariLengkap, jam } from '@/utils/format'

// Kerangka halaman booking: langkah, info jadwal, form di kiri, ringkasan di kanan
const props = defineProps({
  barang: Boolean,
  jadwal: Object,
  memuat: Boolean,
  error: String,
  mengirim: Boolean,
  errorKirim: String,
})
defineEmits(['cobaLagi', 'kirim'])

const langkah = computed(() => [
  'Pilih Jadwal',
  props.barang ? 'Data Barang' : 'Data Penumpang',
  'Pembayaran',
  'E-Ticket Terbit',
])

// Jadwal yang batal, sudah berangkat, atau jamnya lewat tidak bisa dipesan
const ditutup = computed(
  () =>
    props.jadwal &&
    (['CANCELLED', 'DEPARTED'].includes(props.jadwal.status) ||
      new Date(props.jadwal.departureAt) <= new Date()),
)
const pesan = computed(() => {
  if (props.error) return props.error
  if (!props.jadwal) return 'Pilih jadwal kapal dulu, baru isi datanya di sini.'
  return ditutup.value ? 'Jadwal ini sudah tidak bisa dipesan. Pilih jadwal lain.' : ''
})
</script>

<template>
  <div class="halaman-booking skala-layar flex min-h-screen flex-col bg-background text-on-surface">
    <AppHeader />

    <main class="flex-1 pb-12">
      <section class="bg-surface-container-low py-5 shadow-sm">
        <ol class="mx-auto flex max-w-6xl items-center gap-2 px-4 sm:gap-4 sm:px-6">
          <li
            v-for="(nama, i) in langkah"
            :key="nama"
            class="flex items-center gap-2 sm:gap-3"
            :class="i ? 'flex-1' : ''"
            :aria-current="i === 1 ? 'step' : undefined"
          >
            <span
              v-if="i"
              class="h-0.5 flex-1 bg-surface-container-highest"
              aria-hidden="true"
            ></span>
            <span
              class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-label-lg"
              :class="
                [
                  'bg-tertiary-fixed text-on-tertiary-fixed',
                  'bg-primary-container text-on-primary shadow-md',
                ][i] || 'bg-surface-container-high text-on-surface-variant'
              "
            >
              <span v-if="i === 0" class="material-symbols-outlined" aria-hidden="true">check</span>
              <template v-else>{{ i + 1 }}</template>
            </span>
            <span
              class="text-label-lg max-lg:sr-only"
              :class="i === 1 ? 'text-primary max-lg:not-sr-only' : 'text-on-surface-variant'"
              >{{ nama }}</span
            >
          </li>
        </ol>
      </section>

      <div class="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        <p
          v-if="memuat"
          class="py-20 text-center text-body-lg text-on-surface-variant"
          role="status"
        >
          Memuat jadwal...
        </p>

        <div
          v-else-if="pesan"
          class="flex flex-col items-center gap-4 rounded-xl bg-surface-container-lowest p-10 text-center shadow-sm"
        >
          <span class="material-symbols-outlined text-secondary" aria-hidden="true"
            >directions_boat</span
          >
          <h1 class="text-headline-sm text-primary">{{ pesan }}</h1>
          <div class="flex flex-wrap justify-center gap-3">
            <button v-if="error" type="button" class="tombol" @click="$emit('cobaLagi')">
              Coba lagi
            </button>
            <router-link :to="{ name: 'schedule-result' }" class="tombol">Lihat jadwal</router-link>
          </div>
        </div>

        <form v-else @submit.prevent="$emit('kirim')">
          <section
            class="relative mb-6 flex flex-col justify-between gap-4 overflow-hidden rounded-xl bg-primary-container p-5 text-on-primary shadow-md md:flex-row md:items-center"
            aria-label="Jadwal yang dipesan"
          >
            <div class="flex items-center gap-4">
              <span
                class="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-surface-container-lowest/10 text-secondary-fixed"
                aria-hidden="true"
                ><span class="material-symbols-outlined">directions_boat</span></span
              >
              <div>
                <p class="text-label-md text-secondary-fixed">{{ jadwal.ship.name }}</p>
                <h1 class="flex flex-wrap items-center gap-x-2 text-headline-md">
                  {{ jadwal.route.origin.name }}
                  <span class="material-symbols-outlined text-secondary-fixed" aria-label="ke"
                    >arrow_forward</span
                  >
                  {{ jadwal.route.destination.name }}
                </h1>
                <p class="text-body-sm text-primary-fixed-dim">
                  {{ jadwal.route.origin.city }} ke {{ jadwal.route.destination.city }},
                  {{
                    jadwal.route.transitVehicle
                      ? `transit naik ${jadwal.route.transitVehicle === 'BUS' ? 'bus' : 'mobil'}`
                      : 'langsung'
                  }}
                </p>
              </div>
            </div>
            <div class="md:text-right">
              <p class="text-label-lg">{{ hariLengkap(jadwal.departureAt) }}</p>
              <p class="text-body-md text-primary-fixed-dim">
                Berangkat {{ jam(jadwal.departureAt) }} WIB, tiba {{ jam(jadwal.arrivalAt) }} WIB
              </p>
            </div>
          </section>

          <div class="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
            <div class="flex flex-col gap-6"><slot /></div>

            <aside
              class="flex flex-col gap-4 rounded-xl bg-surface-container-lowest p-6 shadow-md lg:sticky lg:top-24"
              aria-label="Ringkasan biaya"
            >
              <h2 class="text-headline-sm text-primary">Ringkasan Biaya</h2>
              <slot name="ringkasan" />
              <label
                class="flex cursor-pointer items-start gap-3 text-body-sm text-on-surface-variant"
              >
                <input
                  type="checkbox"
                  required
                  class="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-secondary"
                />
                Data yang kuisi sudah benar dan sesuai
                {{ barang ? 'barang yang dikirim' : 'kartu identitas' }}.
              </label>
              <p
                v-if="errorKirim"
                class="rounded-lg bg-error-container px-4 py-3 text-body-md text-on-error-container"
                role="alert"
              >
                {{ errorKirim }}
              </p>
              <button type="submit" class="tombol lanjut w-full" :disabled="mengirim">
                {{ mengirim ? 'Menyimpan pesanan...' : 'Lanjut ke Pembayaran' }}
                <span
                  class="material-symbols-outlined transition-transform duration-200"
                  aria-hidden="true"
                  >arrow_forward</span
                >
              </button>
              <p class="text-body-sm text-on-surface-variant">
                Setelah ini kamu punya 15 menit untuk membayar. Lewat dari itu, pesanan batal
                otomatis.
              </p>
            </aside>
          </div>
        </form>
      </div>
    </main>

    <AppFooter />
  </div>
</template>

<style scoped>
@reference '../../assets/main.css';

.halaman-booking {
  --container-6xl: 88rem;
}
@media (min-width: 2200px) and (min-height: 1100px) {
  .halaman-booking {
    --container-6xl: 104rem;
  }
}
.tombol {
  @apply flex items-center justify-center gap-2 rounded-lg bg-secondary px-5 py-3 text-label-lg text-on-secondary transition duration-200 hover:bg-primary hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary active:scale-95 disabled:pointer-events-none disabled:opacity-50;
}
@media (prefers-reduced-motion: no-preference) {
  .lanjut:hover .material-symbols-outlined {
    transform: translateX(4px);
  }
}
</style>
