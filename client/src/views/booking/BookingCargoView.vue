<script setup>
import { computed, ref, watch } from 'vue'
import BookingLayout from '@/components/booking/BookingLayout.vue'
import KolomIsian from '@/components/booking/KolomIsian.vue'
import { useBooking } from '@/composables/useBooking'
import { createCargoBooking } from '@/services/bookingService'
import { angka, rupiah } from '@/utils/format'

const booking = useBooking()
const { scheduleId, jadwal } = booking

/* ---------- Tarif. Harus sama dengan server/src/modules/booking/booking.service.js ----------
   Ini hanya perkiraan untuk ditampilkan, harga akhir selalu dihitung server */
const TARIF_PER_KG = 5000
const PEMBAGI_VOLUME = 5000

const beratVolume = (b) => (b.lengthCm * b.widthCm * b.heightCm) / PEMBAGI_VOLUME || 0
const beratHitung = (b) => Math.ceil(Math.max(b.weightKg || 0, beratVolume(b)))

let nomor = 0
const barangBaru = (weightKg = '') => ({
  id: ++nomor,
  description: '',
  weightKg,
  lengthCm: '',
  widthCm: '',
  heightCm: '',
})
const barang = ref([barangBaru(booking.jumlahAwal)])

const totalKg = computed(() => barang.value.reduce((t, b) => t + beratHitung(b), 0))
const lebihKg = computed(() => totalKg.value - (jadwal.value?.availableCargoKg ?? 0))

// Pesan kapasitas lama dihapus begitu barangnya diubah
watch(totalKg, () => (booking.errorKirim.value = ''))

const ukuran = [
  { kunci: 'weightKg', label: 'Berat', satuan: 'kg', maks: 100000 },
  { kunci: 'lengthCm', label: 'Panjang', satuan: 'cm', maks: 2000 },
  { kunci: 'widthCm', label: 'Lebar', satuan: 'cm', maks: 2000 },
  { kunci: 'heightCm', label: 'Tinggi', satuan: 'cm', maks: 2000 },
]

function kirim() {
  if (lebihKg.value > 0) {
    booking.errorKirim.value = `Kapasitas kurang ${angka(lebihKg.value)} kg. Kurangi barang atau pilih jadwal lain.`
    return
  }
  return booking.kirim(() =>
    createCargoBooking({
      scheduleId,
      cargoItems: barang.value.map(({ id: _id, ...b }) => b),
    }),
  )
}
</script>

<template>
  <BookingLayout
    barang
    :jadwal="jadwal"
    :memuat="booking.memuat.value"
    :error="booking.errorMuat.value"
    :mengirim="booking.mengirim.value"
    :error-kirim="booking.errorKirim.value"
    @coba-lagi="booking.muatJadwal"
    @kirim="kirim"
  >
    <section class="kartu">
      <h2 class="judul">
        <span class="ikon" aria-hidden="true"
          ><span class="material-symbols-outlined">package_2</span></span
        >
        Data Barang
      </h2>
      <p class="mt-1 text-body-md text-on-surface-variant">
        Tarif {{ rupiah(TARIF_PER_KG) }} per kg. Barang yang ringan tapi besar dihitung dari
        ukurannya: panjang x lebar x tinggi (cm) dibagi {{ angka(PEMBAGI_VOLUME) }}.
      </p>

      <fieldset
        v-for="(b, i) in barang"
        :key="b.id"
        class="mt-4 min-w-0 rounded-xl bg-surface-container-low p-5"
      >
        <legend class="sr-only">Barang {{ i + 1 }}</legend>
        <div class="mb-4 flex items-center justify-between">
          <p class="flex items-center gap-2 text-label-lg text-primary" aria-hidden="true">
            <span
              class="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-label-sm text-on-primary"
              >{{ i + 1 }}</span
            >
            Barang {{ i + 1 }}
          </p>
          <button
            v-if="barang.length > 1"
            type="button"
            class="tautan hapus"
            :aria-label="`Hapus barang ${i + 1}`"
            @click="barang.splice(i, 1)"
          >
            Hapus
          </button>
        </div>
        <KolomIsian
          :id="`barang-${b.id}`"
          v-model.trim="b.description"
          label="Nama barang"
          placeholder="Contoh: kulkas 2 pintu"
          maxlength="191"
          required
        />
        <div class="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <KolomIsian
            v-for="u in ukuran"
            :id="`${u.kunci}-${b.id}`"
            :key="u.kunci"
            v-model.number="b[u.kunci]"
            :label="u.label"
            :satuan="u.satuan"
            type="number"
            min="0.1"
            :max="u.maks"
            step="0.1"
            inputmode="decimal"
            required
          />
        </div>
        <p class="mt-4 text-body-md text-on-surface-variant">
          Dihitung <b class="font-semibold text-on-surface">{{ angka(beratHitung(b)) }} kg</b>
          {{ beratVolume(b) > (b.weightKg || 0) ? 'dari ukuran' : 'dari berat' }}, biaya
          <b class="font-semibold text-on-surface">{{ rupiah(beratHitung(b) * TARIF_PER_KG) }}</b>
        </p>
      </fieldset>

      <button type="button" class="tautan mt-4" @click="barang.push(barangBaru())">
        <span class="material-symbols-outlined" aria-hidden="true">add</span>
        Tambah barang
      </button>
    </section>

    <template #ringkasan>
      <dl class="flex flex-col gap-3 text-body-md">
        <div class="flex justify-between gap-4">
          <dt>{{ barang.length }} barang, {{ angka(totalKg) }} kg</dt>
          <dd class="whitespace-nowrap">{{ rupiah(totalKg * TARIF_PER_KG) }}</dd>
        </div>
        <div class="flex justify-between gap-4" :class="{ 'text-error': lebihKg > 0 }">
          <dt>Sisa kapasitas kapal</dt>
          <dd class="whitespace-nowrap">{{ angka(jadwal.availableCargoKg) }} kg</dd>
        </div>
        <div
          class="flex items-center justify-between gap-4 border-t border-surface-container-high pt-3"
        >
          <dt class="text-label-lg">Total bayar</dt>
          <dd class="text-headline-md whitespace-nowrap text-primary">
            {{ rupiah(totalKg * TARIF_PER_KG) }}
          </dd>
        </div>
      </dl>
    </template>
  </BookingLayout>
</template>

<style scoped src="@/components/booking/booking.css"></style>
