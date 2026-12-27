<script setup>
import { computed, ref } from 'vue'
import { hariSingkat, rupiah } from '@/utils/format'

// Grafik batang bertumpuk. harian: [{ tanggal, online, tunai }]
const props = defineProps({ harian: { type: Array, required: true } })

const SERI = [
  { kunci: 'online', label: 'Online', warna: '#006398' },
  { kunci: 'tunai', label: 'Tunai di loket', warna: '#269f93' },
]
const total = (h) => h.online + h.tunai
const hari = (tanggal, opsi) =>
  new Date(`${tanggal}T00:00:00Z`).toLocaleDateString('id-ID', { timeZone: 'UTC', ...opsi })

// Batas atas sumbu dibulatkan ke angka yang enak dibaca (1, 2, 2,5, 5, atau 10)
const langkah = computed(() => {
  const kasar = Math.max(...props.harian.map(total)) / 4
  const pangkat = 10 ** Math.floor(Math.log10(kasar))
  return [1, 2, 2.5, 5, 10].find((n) => n * pangkat >= kasar) * pangkat
})
const kosong = computed(() => props.harian.every((h) => !total(h)))
const tinggi = (nilai) => `${(nilai / (langkah.value * 4)) * 100}%`

const ringkas = (n) => {
  const [bagi, satuan] = n >= 1e6 ? [1e6, ' jt'] : n >= 1e3 ? [1e3, ' rb'] : [1, '']
  return (n / bagi).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + satuan
}

// Untuk 30 hari, tanggal ditulis tiap 5 hari supaya tidak bertumpuk
const panjang = computed(() => props.harian.length > 7)
const tulisLabel = (i) => !panjang.value || (props.harian.length - 1 - i) % 5 === 0

const disorot = ref(null)
const tabel = ref(false)
const posisi = (i) => {
  const x = ((i + 0.5) / props.harian.length) * 100
  return { left: `${x}%`, transform: `translateX(${x < 25 ? '-10%' : x > 75 ? '-90%' : '-50%'})` }
}
</script>

<template>
  <div>
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <ul class="flex flex-wrap gap-4 text-label-md text-on-surface-variant">
        <li v-for="s in SERI" :key="s.kunci" class="flex items-center gap-2">
          <span class="h-3 w-3 rounded-sm" :style="{ background: s.warna }"></span>{{ s.label }}
        </li>
      </ul>
      <button type="button" class="aksi" :aria-pressed="tabel" @click="tabel = !tabel">
        {{ tabel ? 'Lihat grafik' : 'Lihat tabel' }}
      </button>
    </div>

    <div v-if="tabel" class="max-h-72 overflow-y-auto">
      <table class="tabel-angka w-full text-body-sm">
        <thead>
          <tr class="bg-surface-container-low text-label-sm text-on-surface-variant uppercase">
            <th class="text-left">Tanggal</th>
            <th class="text-right">Online</th>
            <th class="text-right">Tunai</th>
            <th class="text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="h in harian" :key="h.tanggal">
            <td>{{ hariSingkat(h.tanggal) }}</td>
            <td class="text-right">{{ rupiah(h.online) }}</td>
            <td class="text-right">{{ rupiah(h.tunai) }}</td>
            <td class="text-right font-semibold text-primary">{{ rupiah(total(h)) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <p v-else-if="kosong" class="kosong">
      <span class="material-symbols-outlined" aria-hidden="true">bar_chart</span>
      Belum ada pembayaran di periode ini.
    </p>

    <div v-else class="flex gap-3">
      <div
        class="relative h-60 xl:h-80 w-12 shrink-0 text-right text-body-sm text-on-surface-variant"
        aria-hidden="true"
      >
        <span
          v-for="n in 5"
          :key="n"
          class="absolute right-0 translate-y-1/2 whitespace-nowrap"
          :style="{ bottom: tinggi(langkah * (n - 1)) }"
          >{{ ringkas(langkah * (n - 1)) }}</span
        >
      </div>
      <div class="min-w-0 flex-1">
        <div class="relative h-60 xl:h-80">
          <div
            v-for="n in 5"
            :key="n"
            class="absolute inset-x-0 border-t"
            :class="n === 1 ? 'border-outline-variant' : 'border-surface-container-high'"
            :style="{ bottom: tinggi(langkah * (n - 1)) }"
          ></div>
          <div class="absolute inset-0 flex">
            <button
              v-for="(h, i) in harian"
              :key="h.tanggal"
              type="button"
              class="batang"
              :aria-label="`${hariSingkat(h.tanggal)}: online ${rupiah(h.online)}, tunai ${rupiah(h.tunai)}`"
              @mouseenter="disorot = i"
              @mouseleave="disorot = null"
              @focus="disorot = i"
              @blur="disorot = null"
            >
              <span
                v-if="h.tunai"
                class="isi rounded-t"
                :style="{ height: tinggi(h.tunai), background: SERI[1].warna }"
              ></span>
              <span
                v-if="h.online"
                class="isi"
                :class="h.tunai ? 'border-t-2 border-surface-container-lowest' : 'rounded-t'"
                :style="{ height: tinggi(h.online), background: SERI[0].warna }"
              ></span>
            </button>
          </div>
          <div
            v-if="disorot !== null"
            class="pointer-events-none absolute top-0 z-10 rounded-lg bg-primary px-3 py-2 text-body-sm whitespace-nowrap text-on-primary shadow-lg"
            :style="posisi(disorot)"
          >
            <strong class="block text-label-md">{{ hariSingkat(harian[disorot].tanggal) }}</strong>
            <span v-for="s in SERI" :key="s.kunci" class="flex items-center gap-2">
              <span class="h-2 w-2 rounded-sm" :style="{ background: s.warna }"></span>
              {{ s.label }}: {{ rupiah(harian[disorot][s.kunci]) }}
            </span>
            <span class="mt-1 block font-semibold"
              >Total: {{ rupiah(total(harian[disorot])) }}</span
            >
          </div>
        </div>
        <div class="mt-2 flex text-body-sm text-on-surface-variant" aria-hidden="true">
          <span
            v-for="(h, i) in harian"
            :key="h.tanggal"
            class="flex min-w-0 flex-1 flex-col items-center whitespace-nowrap"
          >
            <template v-if="tulisLabel(i)">
              <span v-if="!panjang">{{ hari(h.tanggal, { weekday: 'short' }) }}</span>
              <span>{{ hari(h.tanggal, { day: 'numeric', month: 'numeric' }) }}</span>
            </template>
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
@reference '../../assets/main.css';

.batang {
  @apply flex h-full min-w-0 flex-1 cursor-pointer flex-col items-center justify-end rounded-t-lg px-px transition-colors duration-200 hover:bg-surface-container-low/70;
}
.isi {
  @apply block w-full max-w-7 transition-[height] duration-300;
}
.tabel-angka td,
.tabel-angka th {
  @apply px-3 py-2;
}
@media (max-width: 1023px) {
  .tabel-angka thead {
    @apply not-sr-only;
  }
  .tabel-angka tbody tr {
    display: table-row;
  }
}
</style>
