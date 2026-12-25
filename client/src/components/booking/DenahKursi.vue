<script setup>
import { computed, ref } from 'vue'

// Denah kursi satu kapal, digambar mendatar. Bagian depan kapal ada di kiri
const props = defineProps({
  seats: { type: Array, required: true },
  dipilih: { type: Array, default: () => [] }, // nomor kursi yang sedang dipilih
  penuh: Boolean, // semua penumpang sudah punya kursi
})
defineEmits(['klik'])

const kamar = computed(() => props.seats.some((k) => k.level)) // kapal dengan tempat tidur
const daftarLantai = computed(() => [...new Set(props.seats.map((k) => k.deck))])
const lantai = ref(1)
const kursiLantai = computed(() => props.seats.filter((k) => k.deck === lantai.value))

// Denah mendatar: baris kursi berjajar ke samping, kolom kursi (A, B, C) menurun ke bawah
const panjang = computed(() => Math.max(...kursiLantai.value.map((k) => k.row)))
const kiri = computed(() => (Math.max(...props.seats.map((k) => k.column)) + 1) / 2)
const barisGrid = (kolom) => kolom + (kolom < kiri.value ? 1 : 2) // satu baris dilewati untuk lorong
const barisDepan = computed(() => kursiLantai.value.filter((k) => k.row === 1))
const namaKolom = (k) =>
  k.level ? (k.level === 'ATAS' ? 'Atas' : 'Bawah') : k.number.replace(/\d+/, '')

const terpilih = (k) => props.dipilih.includes(k.number)
const label = (k) =>
  [
    k.level ? `Kamar ${k.number}, ${k.level.toLowerCase()}, lantai ${k.deck}` : `Kursi ${k.number}`,
    k.taken && 'sudah terisi',
  ]
    .filter(Boolean)
    .join(', ')
</script>

<template>
  <div class="flex flex-col items-center gap-4">
    <ul class="flex flex-wrap justify-center gap-x-5 gap-y-2 text-body-sm" aria-label="Keterangan">
      <li class="flex items-center gap-2"><span class="contoh kosong"></span>Kosong</li>
      <li class="flex items-center gap-2"><span class="contoh pilihan"></span>Pilihanmu</li>
      <li class="flex items-center gap-2"><span class="contoh terisi"></span>Terisi</li>
    </ul>

    <div v-if="daftarLantai.length > 1" class="flex rounded-lg bg-surface-container p-1">
      <button
        v-for="l in daftarLantai"
        :key="l"
        type="button"
        class="rounded-md px-4 py-2 text-label-lg transition duration-200 focus-visible:outline-2 focus-visible:outline-secondary"
        :class="
          l === lantai
            ? 'bg-surface-container-lowest text-primary shadow-sm'
            : 'text-on-surface-variant hover:text-primary'
        "
        :aria-pressed="l === lantai"
        @click="lantai = l"
      >
        Lantai {{ l }}
      </button>
    </div>

    <p class="text-body-sm text-on-surface-variant xl:hidden">Geser denah ke samping.</p>
    <!-- Kalau layarnya sempit, hanya denahnya yang digeser, bukan seluruh halaman -->
    <div class="bingkai w-full overflow-x-auto pb-2">
      <div class="lambung">
        <span class="ujung">Depan</span>
        <div class="petak" :style="{ '--panjang': panjang }">
          <span
            v-for="k in barisDepan"
            :key="k.column"
            class="nama"
            :style="{ gridRow: barisGrid(k.column), gridColumn: 1 }"
            aria-hidden="true"
            >{{ namaKolom(k) }}</span
          >
          <span
            v-for="n in panjang"
            :key="n"
            class="lorong"
            :style="{ gridRow: kiri + 1, gridColumn: n + 1 }"
            aria-hidden="true"
            >{{ kamar ? '' : n }}</span
          >
          <button
            v-for="k in kursiLantai"
            :key="k.number"
            type="button"
            class="tempat"
            :class="k.taken ? 'terisi' : terpilih(k) ? 'pilihan' : 'kosong'"
            :style="{ gridRow: barisGrid(k.column), gridColumn: k.row + 1 }"
            :disabled="k.taken || (penuh && !terpilih(k))"
            :aria-pressed="terpilih(k)"
            :aria-label="label(k)"
            @click="$emit('klik', k.number)"
          >
            {{ k.number }}
          </button>
        </div>
        <span class="ujung">Belakang</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
@reference '../../assets/main.css';

.bingkai {
  container-type: inline-size;
}
.lambung {
  @apply mx-auto flex w-max items-center gap-2 border-2 border-outline-variant bg-surface-container-lowest py-5 pr-2 pl-6;
  border-radius: 6rem 1.25rem 1.25rem 6rem / 50% 1.25rem 1.25rem 50%;
}
.ujung {
  @apply rotate-180 text-label-md text-on-surface-variant;
  writing-mode: vertical-rl;
}
.petak {
  /* Lebar kursi mengikuti tempat yang ada, tapi di HP tetap cukup besar untuk jari */
  --terkecil: 2.25rem;
  --lebar: clamp(var(--terkecil), calc((100cqw - 8.75rem) / var(--panjang) - 0.25rem), 2.75rem);
  @apply grid;
  gap: 0.25rem;
  grid-template-columns: auto repeat(var(--panjang), var(--lebar));
}
.nama {
  @apply self-center pr-1 text-right text-label-sm tracking-normal text-secondary;
}
.lorong {
  @apply flex h-7 items-center justify-center text-label-sm tracking-normal text-on-surface-variant;
}
.tempat {
  height: 2.5rem;
  @apply cursor-pointer rounded-md text-label-sm tracking-normal transition duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary disabled:cursor-not-allowed;
}
@media (min-width: 1280px) {
  .petak {
    --terkecil: 1.5rem;
  }
}
.contoh {
  @apply h-4 w-4 rounded-sm;
}
.kosong {
  @apply bg-secondary-fixed text-on-secondary-fixed;
}
button.kosong:hover:enabled {
  @apply bg-secondary-container;
}
.pilihan {
  @apply bg-secondary text-on-secondary;
}
.terisi {
  @apply bg-outline-variant text-on-surface-variant/60;
}
</style>
