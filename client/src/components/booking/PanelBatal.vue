<script setup>
import { computed, onMounted, ref } from 'vue'
import { cancelBooking } from '@/services/bookingService'
import { rupiah } from '@/utils/format'
import { persenRefund } from '@/utils/pesanan'

// Formulir pembatalan. Pesanan yang belum dibayar cukup konfirmasi, yang sudah dibayar
// menampilkan perkiraan refund
const props = defineProps({ pesanan: Object, sekarang: Number })
const emit = defineEmits(['tutup', 'selesai', 'berubah'])

const daftarAlasan = [
  'Perubahan rencana perjalanan',
  'Salah memilih jadwal atau kapal',
  'Sakit atau ada keperluan mendadak',
  'Kapal ditunda atau batal berangkat',
  'Alasan lain',
]
const alasan = ref(daftarAlasan[0])
const catatan = ref('')

const dibayar = computed(() => props.pesanan.status === 'PAID')
const persen = computed(() => (dibayar.value ? persenRefund(props.pesanan, props.sekarang) : 0))
const kembali = computed(() => Math.floor((props.pesanan.totalPrice * persen.value) / 100))

const panel = ref(null)
onMounted(() => {
  const halus = !matchMedia('(prefers-reduced-motion: reduce)').matches
  panel.value.scrollIntoView({ behavior: halus ? 'smooth' : 'auto', block: 'start' })
  panel.value.focus({ preventScroll: true })
})

const mengirim = ref(false)
const error = ref('')
async function kirim() {
  if (mengirim.value) return
  mengirim.value = true
  error.value = ''
  try {
    const teks = catatan.value.trim()
    const isi = teks ? `${alasan.value}: ${teks}` : alasan.value
    emit('selesai', (await cancelBooking(props.pesanan.code, isi)).data.data)
  } catch (err) {
    error.value = err.response?.data?.message || 'Tidak bisa terhubung ke server'
    // 409 = status pesanan sudah berubah, jadi daftar perlu dimuat ulang
    if (err.response?.status === 409) emit('berubah', error.value)
  } finally {
    mengirim.value = false
  }
}
</script>

<template>
  <section
    ref="panel"
    tabindex="-1"
    class="scroll-mt-24 overflow-hidden rounded-xl bg-surface-container-lowest shadow-lg outline-none"
    :aria-label="dibayar ? 'Formulir refund' : 'Konfirmasi pembatalan'"
  >
    <header class="flex items-center gap-4 bg-primary-container px-5 py-4 text-on-primary sm:px-6">
      <span class="material-symbols-outlined text-secondary-fixed" aria-hidden="true">{{
        dibayar ? 'currency_exchange' : 'cancel'
      }}</span>
      <div class="min-w-0">
        <h2 class="text-headline-sm">
          {{ dibayar ? 'Pengajuan Pembatalan dan Refund' : 'Batalkan pesanan ini?' }}
        </h2>
        <p class="text-body-sm text-primary-fixed-dim">Kode booking {{ pesanan.code }}</p>
      </div>
    </header>

    <form class="flex flex-col gap-6 p-5 sm:p-6" @submit.prevent="kirim">
      <p class="text-body-md text-on-surface-variant">
        {{
          pesanan.type === 'BARANG'
            ? 'Semua barang di pesanan ini ikut dibatalkan.'
            : 'Semua penumpang di pesanan ini ikut dibatalkan dan tempatnya bisa dipesan orang lain.'
        }}
        {{ dibayar ? '' : 'Kamu belum membayar, jadi tidak ada biaya apa pun.' }}
      </p>

      <div class="grid gap-6" :class="dibayar && 'lg:grid-cols-2'">
        <div class="flex flex-col gap-4">
          <label class="flex flex-col gap-1.5 text-label-lg text-primary">
            Alasan pembatalan
            <select v-model="alasan" class="kolom cursor-pointer">
              <option v-for="a in daftarAlasan" :key="a">{{ a }}</option>
            </select>
          </label>
          <label class="flex flex-col gap-1.5 text-label-lg text-primary">
            Catatan (boleh dikosongkan)
            <input v-model="catatan" class="kolom" maxlength="120" />
          </label>
        </div>

        <div v-if="dibayar" class="flex flex-col gap-3 rounded-xl bg-surface-container-low p-5">
          <h3 class="text-label-lg text-primary">Rincian pengembalian dana</h3>
          <dl class="flex flex-col gap-2 text-body-md">
            <div class="flex justify-between gap-4">
              <dt class="text-on-surface-variant">Yang sudah dibayar</dt>
              <dd class="text-primary">{{ rupiah(pesanan.totalPrice) }}</dd>
            </div>
            <div class="flex justify-between gap-4">
              <dt class="text-on-surface-variant">Potongan ({{ 100 - persen }}%)</dt>
              <dd :class="persen < 100 ? 'text-error' : 'text-primary'">
                {{ rupiah(pesanan.totalPrice - kembali) }}
              </dd>
            </div>
          </dl>
          <div class="h-2 overflow-hidden rounded-full bg-surface-container-highest">
            <div class="h-full rounded-full bg-secondary" :style="{ width: `${persen}%` }"></div>
          </div>
          <div class="flex flex-wrap items-baseline justify-between gap-x-4">
            <span class="text-label-lg text-primary">Dana kembali</span>
            <strong class="text-headline-md text-on-tertiary-fixed-variant">{{
              rupiah(kembali)
            }}</strong>
          </div>
        </div>
      </div>

      <label class="flex cursor-pointer items-start gap-3 text-body-md text-on-surface-variant">
        <input
          type="checkbox"
          required
          class="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-secondary"
        />
        Aku mengerti pesanan yang dibatalkan tidak bisa dikembalikan lagi.
      </label>

      <p
        v-if="error"
        class="rounded-lg bg-error-container px-4 py-3 text-body-md text-on-error-container"
        role="alert"
      >
        {{ error }}
      </p>

      <div class="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" class="tombol" :disabled="mengirim" @click="$emit('tutup')">
          Tidak jadi
        </button>
        <button type="submit" class="tombol yakin" :disabled="mengirim || (dibayar && !persen)">
          {{
            mengirim
              ? 'Memproses...'
              : dibayar
                ? `Ajukan Refund ${rupiah(kembali)}`
                : 'Ya, Batalkan Pesanan'
          }}
        </button>
      </div>
    </form>
  </section>
</template>

<style scoped>
@reference '../../assets/main.css';

.kolom {
  @apply w-full rounded-lg bg-surface-container-low px-4 py-3 text-body-lg text-on-surface ring-1 ring-transparent transition duration-200 hover:ring-secondary-container focus:bg-surface-container-lowest focus:outline-2 focus:outline-secondary;
}
.tombol {
  @apply rounded-lg bg-surface-container-high px-5 py-3 text-label-lg text-primary transition duration-200 hover:bg-surface-container-highest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary active:scale-95 disabled:pointer-events-none disabled:opacity-50;
}
.tombol.yakin {
  @apply bg-error text-on-error hover:bg-on-error-container hover:shadow-lg;
}
</style>
