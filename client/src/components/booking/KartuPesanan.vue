<script setup>
import { computed } from 'vue'
import { angka, hariLengkap, hariSingkat, jam, rupiah } from '@/utils/format'
import { durasi, kelompok, label, persenRefund, sebutanTempat, sisaBayar } from '@/utils/pesanan'

// Kartu besar untuk pesanan yang masih berjalan
const props = defineProps({ pesanan: Object, sekarang: Number, panelTerbuka: Boolean })
defineEmits(['batalkan'])

const jadwal = computed(() => props.pesanan.schedule)
const status = computed(() => label(props.pesanan, props.sekarang))
const menunggu = computed(() => kelompok(props.pesanan, props.sekarang) === 'MENUNGGU')
const checkIn = computed(() => props.pesanan.status === 'CHECKED_IN')
const bisaBatal = computed(() => menunggu.value || persenRefund(props.pesanan, props.sekarang) > 0)
</script>

<template>
  <article class="overflow-hidden rounded-xl bg-surface-container-lowest shadow-md">
    <header
      class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 bg-primary px-5 py-3 text-on-primary sm:px-6"
    >
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span class="rounded-full px-3 py-1 text-label-md" :class="status.warna">{{
          status.teks
        }}</span>
        <span class="text-body-sm text-primary-fixed-dim"
          >Kode booking <strong class="text-on-primary">{{ pesanan.code }}</strong></span
        >
      </div>
      <span class="text-body-sm text-primary-fixed-dim"
        >Dipesan {{ hariSingkat(pesanan.createdAt) }}, {{ jam(pesanan.createdAt) }} WIB</span
      >
    </header>

    <div class="flex flex-col gap-6 p-5 sm:p-6 lg:flex-row lg:items-center lg:gap-8">
      <div class="flex min-w-0 flex-1 flex-col gap-5">
        <p class="text-label-lg text-secondary">{{ hariLengkap(jadwal.departureAt) }}</p>

        <div class="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <h3 class="text-headline-sm text-primary">{{ jadwal.route.origin.name }}</h3>
            <p class="text-body-md text-on-surface-variant">{{ jadwal.route.origin.city }}</p>
            <p class="mt-1 text-headline-sm text-primary">{{ jam(jadwal.departureAt) }} WIB</p>
          </div>
          <div class="flex flex-col justify-center md:items-center md:text-center">
            <span class="text-label-md text-secondary">{{ durasi(jadwal) }}</span>
            <span class="my-1 hidden w-full items-center md:flex" aria-hidden="true">
              <span class="h-2.5 w-2.5 rounded-full bg-secondary"></span>
              <span class="h-0.5 flex-1 bg-surface-container-highest"></span>
              <span class="kapal material-symbols-outlined px-1 text-secondary"
                >directions_boat</span
              >
              <span class="h-0.5 flex-1 bg-surface-container-highest"></span>
              <span class="h-2.5 w-2.5 rounded-full bg-primary"></span>
            </span>
            <span class="text-body-sm text-on-surface-variant">
              {{ jadwal.ship.name
              }}{{
                jadwal.route.transitVehicle
                  ? `, transit naik ${jadwal.route.transitVehicle === 'BUS' ? 'bus' : 'mobil'}`
                  : ', langsung'
              }}
            </span>
          </div>
          <div class="md:text-right">
            <h3 class="text-headline-sm text-primary">{{ jadwal.route.destination.name }}</h3>
            <p class="text-body-md text-on-surface-variant">{{ jadwal.route.destination.city }}</p>
            <p class="mt-1 text-headline-sm text-primary">{{ jam(jadwal.arrivalAt) }} WIB</p>
          </div>
        </div>

        <ul class="flex flex-wrap gap-2">
          <li v-for="o in pesanan.passengers" :key="`p${o.id}`" class="isi">
            <span class="material-symbols-outlined text-secondary" aria-hidden="true">person</span>
            <span class="min-w-0 break-words">{{ o.name }}</span>
            <strong v-if="o.seatNumber">{{ sebutanTempat(pesanan) }} {{ o.seatNumber }}</strong>
          </li>
          <li v-for="b in pesanan.cargoItems" :key="`b${b.id}`" class="isi">
            <span class="material-symbols-outlined text-secondary" aria-hidden="true"
              >package_2</span
            >
            <span class="min-w-0 break-words">{{ b.description }}</span>
            <strong>{{ angka(b.weightKg) }} kg</strong>
          </li>
        </ul>
      </div>

      <div class="flex flex-col gap-3 rounded-xl bg-surface-container-low p-5 lg:w-72 lg:shrink-0">
        <div>
          <p class="text-label-md text-on-surface-variant">
            {{ menunggu ? 'Total yang harus dibayar' : 'Total pembayaran' }}
          </p>
          <p class="text-headline-md text-primary">{{ rupiah(pesanan.totalPrice) }}</p>
          <p v-if="menunggu" class="text-body-sm text-on-surface-variant">
            Bayar dalam
            <strong class="text-error tabular-nums">{{ sisaBayar(pesanan, sekarang) }}</strong>
          </p>
        </div>

        <router-link
          v-if="menunggu || jadwal.status !== 'CANCELLED'"
          class="tombol"
          :to="{
            name: menunggu ? 'payment' : 'ticket',
            params: { bookingCode: pesanan.code },
          }"
        >
          <span class="material-symbols-outlined" aria-hidden="true">{{
            menunggu ? 'payments' : 'qr_code_2'
          }}</span>
          {{ menunggu ? 'Bayar Sekarang' : 'Lihat E-Ticket' }}
        </router-link>

        <button
          v-if="bisaBatal && !checkIn"
          type="button"
          class="tombol batal"
          :aria-expanded="panelTerbuka"
          @click="$emit('batalkan')"
        >
          <span class="material-symbols-outlined" aria-hidden="true">cancel</span>
          {{ menunggu ? 'Batalkan Pesanan' : 'Ajukan Refund' }}
        </button>
        <p v-else-if="!checkIn" class="text-body-sm text-on-surface-variant">
          Kurang dari 12 jam sebelum berangkat, jadi pesanan ini tidak bisa dibatalkan.
        </p>
      </div>
    </div>
  </article>
</template>

<style scoped>
@reference '../../assets/main.css';

.isi {
  @apply flex max-w-full items-center gap-2 rounded-lg bg-surface-container-low px-3 py-1.5 text-body-md text-on-surface;
}
.isi strong {
  @apply shrink-0 text-label-lg text-primary;
}
.tombol {
  @apply flex items-center justify-center gap-2 rounded-lg bg-secondary px-4 py-2.5 text-label-lg text-on-secondary transition duration-200 hover:bg-primary hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary active:scale-95;
}
.tombol.batal {
  @apply bg-surface-container-lowest text-error hover:bg-error-container hover:text-on-error-container hover:shadow-none;
}
@media (prefers-reduced-motion: no-preference) {
  .kapal {
    transition: transform 0.4s;
  }
  article:hover .kapal {
    transform: translateX(6px);
  }
}
</style>
