<script setup>
import { computed, onMounted, ref } from 'vue'
import DenahKursi from '@/components/booking/DenahKursi.vue'
import BookingLayout from '@/components/booking/BookingLayout.vue'
import KolomIsian from '@/components/booking/KolomIsian.vue'
import { useBooking } from '@/composables/useBooking'
import { getMe } from '@/services/authService'
import { createPassengerBooking, getSeats } from '@/services/bookingService'
import { rupiah } from '@/utils/format'

const booking = useBooking()
const { scheduleId, jadwal, errorKirim } = booking

/* ---------- Data pemesan, diambil dari akun yang login ---------- */
const pemesan = ref(null)
const isiNamaPemesan = () => (penumpang.value[0].name = pemesan.value.name)

/* ---------- Penumpang ---------- */
let nomor = 0
const penumpangBaru = () => ({
  id: ++nomor,
  name: '',
  gender: '',
  age: '',
  seatNumber: '',
})
const penumpang = ref(Array.from({ length: Math.min(booking.jumlahAwal, 100) }, penumpangBaru))
const total = computed(() => (jadwal.value?.route.basePrice || 0) * penumpang.value.length)

/* ---------- Kursi ---------- */
const kursi = ref([])
const errorKursi = ref('')

async function muatKursi() {
  errorKursi.value = ''
  try {
    kursi.value = (await getSeats(scheduleId)).data.data.seats
    const kosong = new Set(kursi.value.filter((k) => !k.taken).map((k) => k.number))
    // Kursi yang keburu diambil orang lain dilepas dari pilihan
    for (const p of penumpang.value) if (!kosong.has(p.seatNumber)) p.seatNumber = ''
  } catch {
    errorKursi.value = 'Daftar kursi gagal dimuat.'
  }
}
const dipilih = computed(() => penumpang.value.map((p) => p.seatNumber).filter(Boolean))
const sebutan = computed(() => (kursi.value.some((k) => k.level) ? 'kamar' : 'kursi'))

// Kursi diberikan ke penumpang pertama yang belum punya. Klik lagi untuk melepas
function klikKursi(nomorKursi) {
  const semua = penumpang.value
  const pemilik = semua.find((p) => p.seatNumber === nomorKursi)
  if (pemilik) {
    pemilik.seatNumber = ''
    return
  }
  // Kalau sendirian, klik kursi lain berarti langsung pindah
  const p = semua.length === 1 ? semua[0] : semua.find((p) => !p.seatNumber)
  if (p) p.seatNumber = nomorKursi
}

onMounted(async () => {
  if (!scheduleId) return
  muatKursi()
  try {
    pemesan.value = (await getMe()).data.data
  } catch {
    // Data pemesan hanya tampilan, booking tetap bisa dilanjutkan
  }
})

const bagianKursi = ref(null)

async function kirim() {
  const belum = penumpang.value.findIndex((p) => !p.seatNumber)
  if (belum >= 0) {
    errorKirim.value = `Pilih ${sebutan.value} untuk Penumpang ${belum + 1} di denah.`
    bagianKursi.value.scrollIntoView({ block: 'start' })
    return
  }
  const status = await booking.kirim(() =>
    createPassengerBooking({
      scheduleId,
      passengers: penumpang.value.map((p) => ({
        name: p.name,
        gender: p.gender,
        age: p.age,
        seatNumber: p.seatNumber,
      })),
    }),
  )
  if (status === 409) muatKursi()
}
</script>

<template>
  <BookingLayout
    :jadwal="jadwal"
    :memuat="booking.memuat.value"
    :error="booking.errorMuat.value"
    :mengirim="booking.mengirim.value"
    :error-kirim="errorKirim"
    @coba-lagi="(booking.muatJadwal(), muatKursi())"
    @kirim="kirim"
  >
    <!-- Di loket, yang login adalah petugas, bukan pemesan -->
    <section v-if="pemesan && pemesan.role !== 'PETUGAS'" class="kartu">
      <h2 class="judul">
        <span class="ikon" aria-hidden="true"
          ><span class="material-symbols-outlined">badge</span></span
        >
        Data Pemesan
      </h2>
      <dl class="mt-4 grid gap-4 sm:grid-cols-3">
        <div
          v-for="[label, isi] in [
            ['Nama', pemesan.name],
            ['Email', pemesan.email],
            ['Nomor HP', pemesan.phone || 'Belum diisi'],
          ]"
          :key="label"
        >
          <dt class="text-label-md text-on-surface-variant">{{ label }}</dt>
          <dd class="text-body-lg break-words">{{ isi }}</dd>
        </div>
      </dl>
      <button type="button" class="tautan mt-4" @click="isiNamaPemesan">
        <span class="material-symbols-outlined" aria-hidden="true">person_add</span>
        Pakai namaku untuk Penumpang 1
      </button>
    </section>

    <section class="kartu">
      <h2 class="judul">
        <span class="ikon" aria-hidden="true"
          ><span class="material-symbols-outlined">groups</span></span
        >
        Data Penumpang
      </h2>
      <p class="mt-1 text-body-md text-on-surface-variant">
        Isi sesuai kartu identitas, karena akan dicek petugas saat naik kapal.
      </p>

      <fieldset
        v-for="(p, i) in penumpang"
        :key="p.id"
        class="mt-4 min-w-0 rounded-xl bg-surface-container-low p-5"
      >
        <legend class="sr-only">Penumpang {{ i + 1 }}</legend>
        <div class="mb-4 flex items-center justify-between">
          <p class="flex items-center gap-2 text-label-lg text-primary" aria-hidden="true">
            <span
              class="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-label-sm text-on-primary"
              >{{ i + 1 }}</span
            >
            Penumpang {{ i + 1 }}
          </p>
          <button
            v-if="penumpang.length > 1"
            type="button"
            class="tautan hapus"
            :aria-label="`Hapus penumpang ${i + 1}`"
            @click="penumpang.splice(i, 1)"
          >
            Hapus
          </button>
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <KolomIsian
            :id="`nama-${p.id}`"
            v-model.trim="p.name"
            label="Nama lengkap"
            autocomplete="off"
            maxlength="191"
            required
          />
          <KolomIsian :id="`kelamin-${p.id}`" label="Jenis kelamin">
            <select
              :id="`kelamin-${p.id}`"
              v-model="p.gender"
              required
              class="w-full cursor-pointer bg-transparent text-body-md text-on-surface outline-none"
            >
              <option value="" disabled>Pilih jenis kelamin</option>
              <option value="LAKI_LAKI">Laki-laki</option>
              <option value="PEREMPUAN">Perempuan</option>
            </select>
          </KolomIsian>
          <KolomIsian
            :id="`umur-${p.id}`"
            v-model.number="p.age"
            label="Umur"
            satuan="tahun"
            type="number"
            min="0"
            max="120"
            inputmode="numeric"
            required
          />
          <div class="flex flex-col gap-1.5">
            <p class="text-label-md text-on-surface-variant">Nomor {{ sebutan }}</p>
            <p
              class="py-2.5 text-body-md"
              :class="p.seatNumber ? 'font-semibold text-primary' : 'text-on-surface-variant'"
            >
              {{ p.seatNumber || 'Pilih di denah bawah' }}
            </p>
          </div>
        </div>
      </fieldset>

      <button
        type="button"
        class="tautan mt-4"
        :disabled="penumpang.length >= jadwal.availableSeats"
        @click="penumpang.push(penumpangBaru())"
      >
        <span class="material-symbols-outlined" aria-hidden="true">add</span>
        Tambah penumpang
      </button>
    </section>

    <section ref="bagianKursi" class="kartu scroll-mt-24">
      <h2 class="judul">
        <span class="ikon" aria-hidden="true"
          ><span class="material-symbols-outlined">{{
            sebutan === 'kamar' ? 'bed' : 'event_seat'
          }}</span></span
        >
        Pilih {{ sebutan === 'kamar' ? 'Kamar' : 'Kursi' }}
      </h2>
      <p class="mt-1 mb-5 text-body-md text-on-surface-variant" role="status">
        {{ dipilih.length }} dari {{ penumpang.length }} {{ sebutan }} dipilih. Klik lagi untuk
        melepas.
      </p>
      <p v-if="errorKursi" class="flex items-center gap-3 text-body-md text-error" role="alert">
        {{ errorKursi }}
        <button type="button" class="tautan" @click="muatKursi">Coba lagi</button>
      </p>
      <DenahKursi
        v-else-if="kursi.length"
        :seats="kursi"
        :dipilih="dipilih"
        :penuh="penumpang.length > 1 && dipilih.length >= penumpang.length"
        @klik="klikKursi"
      />
    </section>

    <template #ringkasan>
      <dl class="flex flex-col gap-3 text-body-md">
        <div class="flex justify-between gap-4">
          <dt>Tiket {{ penumpang.length }} x {{ rupiah(jadwal.route.basePrice) }}</dt>
          <dd class="whitespace-nowrap">{{ rupiah(total) }}</dd>
        </div>
        <div class="flex justify-between gap-4">
          <dt>{{ sebutan === 'kamar' ? 'Kamar' : 'Kursi' }}</dt>
          <dd class="text-right">
            {{ dipilih.join(', ') || 'Belum dipilih' }}
          </dd>
        </div>
        <div
          class="flex items-center justify-between gap-4 border-t border-surface-container-high pt-3"
        >
          <dt class="text-label-lg">Total bayar</dt>
          <dd class="text-headline-md whitespace-nowrap text-primary">{{ rupiah(total) }}</dd>
        </div>
      </dl>
    </template>
  </BookingLayout>
</template>

<style scoped src="@/components/booking/booking.css"></style>
