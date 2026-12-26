<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import {
  createSchedule,
  deleteSchedule,
  getScheduleOptions,
  updateSchedule,
} from '@/services/adminService'
import { kota, pesanError, STATUS_JADWAL } from '@/utils/admin'
import { angka, hariSingkat, jam, rupiah } from '@/utils/format'

// Jendela tambah & ubah jadwal. Dibuka dari halaman lewat ref: form.value.buka(jadwal, tanggal)
const emit = defineEmits(['tersimpan'])

const jendela = ref(null)
const jadwal = ref(null) // null = menambah jadwal baru
const pilihan = ref(null) // { ships, routes }
const isi = reactive({
  shipId: '',
  routeId: '',
  berangkat: '',
  transit: '',
  tiba: '',
  status: 'ON_TIME',
})
const error = ref('')
const menyimpan = ref(false)

// Kolom tanggal di browser tidak mengenal zona waktu, jadi diisi dan dibaca sebagai WIB
const keKolom = (waktu) =>
  waktu
    ? new Date(waktu)
        .toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' })
        .slice(0, 16)
        .replace(' ', 'T')
    : ''
const dariKolom = (teks) => new Date(`${teks}:00+07:00`)

async function buka(dipilih = null, tanggal = '') {
  jadwal.value = dipilih
  error.value = ''
  Object.assign(isi, {
    shipId: dipilih?.shipId ?? '',
    routeId: dipilih?.routeId ?? '',
    berangkat: dipilih ? keKolom(dipilih.departureAt) : tanggal && `${tanggal}T08:00`,
    transit: keKolom(dipilih?.transitAt),
    tiba: keKolom(dipilih?.arrivalAt),
    status: dipilih?.status ?? 'ON_TIME',
  })
  await nextTick()
  jendela.value.showModal()
  if (!dipilih && !pilihan.value) {
    try {
      pilihan.value = (await getScheduleOptions()).data.data
    } catch (err) {
      error.value = pesanError(err)
    }
  }
}
const tutup = () => jendela.value.close()
defineExpose({ buka })

/* ---------- Kapal & rute ---------- */
const kapal = computed(
  () => jadwal.value?.ship ?? pilihan.value?.ships.find((s) => s.id === isi.shipId),
)
// Rute yang pernah dilayani kapal itu. Kapal yang belum punya jadwal boleh memilih semua rute
const daftarRute = computed(() => {
  const semua = pilihan.value?.routes ?? []
  const milikKapal = semua.filter((r) => r.schedules.some((s) => s.shipId === isi.shipId))
  return milikKapal.length ? milikKapal : semua
})
const rute = computed(
  () => jadwal.value?.route ?? daftarRute.value.find((r) => r.id === isi.routeId),
)
const namaRute = (r) =>
  `${kota(r)}, ${rupiah(r.basePrice)}${r.transitVehicle ? `, transit ${r.transitVehicle.toLowerCase()}` : ''}`

function gantiKapal() {
  isi.routeId = daftarRute.value.length === 1 ? daftarRute.value[0].id : ''
}

/* ---------- Jam transit & tiba mengikuti jam berangkat ---------- */
// Lama perjalanannya diambil dari jadwal yang sedang diubah, atau jadwal terakhir kapal di rute itu
const acuan = computed(
  () =>
    jadwal.value ??
    rute.value?.schedules.find((s) => s.shipId === isi.shipId) ??
    rute.value?.schedules[0],
)
watch(
  () => [isi.berangkat, isi.routeId],
  () => {
    if (!isi.berangkat || !rute.value || !jendela.value?.open) return
    const mulai = dariKolom(isi.berangkat).getTime()
    const a = acuan.value
    const sejak = (waktu) => new Date(waktu) - new Date(a.departureAt)
    isi.transit = a?.transitAt ? keKolom(mulai + sejak(a.transitAt)) : ''
    isi.tiba = keKolom(mulai + (a ? sejak(a.arrivalAt) : rute.value.durationMinutes * 60000))
  },
)

/* ---------- Simpan & hapus ---------- */
async function kirim(permintaan, judul) {
  if (menyimpan.value) return
  menyimpan.value = true
  error.value = ''
  try {
    await permintaan()
    const waktu = dariKolom(isi.berangkat)
    emit('tersimpan', {
      judul,
      isi: `${kapal.value.name}, ${hariSingkat(waktu)} pukul ${jam(waktu)} WIB`,
      waktu,
    })
    tutup()
  } catch (err) {
    error.value = pesanError(err)
  } finally {
    menyimpan.value = false
  }
}

function simpan() {
  const waktu = {
    departureAt: dariKolom(isi.berangkat),
    transitAt: rute.value.transitVehicle ? dariKolom(isi.transit) : null,
    arrivalAt: dariKolom(isi.tiba),
  }
  if (waktu.arrivalAt <= waktu.departureAt)
    return (error.value = 'Jam tiba harus setelah jam berangkat')
  if (
    waktu.transitAt &&
    (waktu.transitAt <= waktu.departureAt || waktu.transitAt >= waktu.arrivalAt)
  )
    return (error.value = 'Jam lanjut dari transit harus di antara jam berangkat dan jam tiba')

  return jadwal.value
    ? kirim(
        () => updateSchedule(jadwal.value.id, { ...waktu, status: isi.status }),
        'Jadwal diperbarui',
      )
    : kirim(
        () => createSchedule({ ...waktu, shipId: isi.shipId, routeId: isi.routeId }),
        'Jadwal ditambahkan',
      )
}

const yakinHapus = ref(false)
watch(jadwal, () => (yakinHapus.value = false))
function hapus() {
  if (!yakinHapus.value) return (yakinHapus.value = true)
  return kirim(() => deleteSchedule(jadwal.value.id), 'Jadwal dihapus')
}
</script>

<template>
  <dialog
    ref="jendela"
    class="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-2xl bg-surface-container-lowest text-on-surface shadow-xl backdrop:bg-primary/60 backdrop:backdrop-blur-sm"
    aria-labelledby="judulJadwal"
    @close="yakinHapus = false"
  >
    <header class="flex items-center gap-3 bg-primary p-space-md text-on-primary">
      <span class="material-symbols-outlined text-secondary-fixed" aria-hidden="true">{{
        jadwal ? 'edit_calendar' : 'add_circle'
      }}</span>
      <div class="flex-1">
        <h2 id="judulJadwal" class="text-headline-sm">
          {{ jadwal ? 'Ubah Jadwal' : 'Tambah Jadwal Baru' }}
        </h2>
        <p class="text-body-sm text-primary-fixed-dim">
          {{ jadwal ? `${jadwal.ship.name}, ${kota(jadwal.route)}` : 'Semua jam memakai WIB' }}
        </p>
      </div>
      <button type="button" class="tutup" aria-label="Tutup" @click="tutup">
        <span class="ikon material-symbols-outlined" aria-hidden="true">close</span>
      </button>
    </header>

    <form class="flex flex-col gap-space-md p-space-lg" @submit.prevent="simpan">
      <div class="grid gap-space-md sm:grid-cols-2">
        <template v-if="!jadwal">
          <label class="isian">
            Kapal
            <select v-model="isi.shipId" class="kolom" required @change="gantiKapal">
              <option value="" disabled>{{ pilihan ? 'Pilih kapal' : 'Memuat...' }}</option>
              <option v-for="s in pilihan?.ships" :key="s.id" :value="s.id">{{ s.name }}</option>
            </select>
          </label>
          <label class="isian">
            Rute
            <select v-model="isi.routeId" class="kolom" required :disabled="!isi.shipId">
              <option value="" disabled>
                {{ isi.shipId ? 'Pilih rute' : 'Pilih kapal dulu' }}
              </option>
              <option v-for="r in daftarRute" :key="r.id" :value="r.id">{{ namaRute(r) }}</option>
            </select>
          </label>
        </template>

        <label class="isian">
          Berangkat
          <input v-model="isi.berangkat" type="datetime-local" class="kolom" required />
        </label>
        <label v-if="rute?.transitVehicle" class="isian">
          Lanjut dari transit
          <input v-model="isi.transit" type="datetime-local" class="kolom" required />
        </label>
        <label class="isian">
          Tiba
          <input v-model="isi.tiba" type="datetime-local" class="kolom" required />
        </label>
        <label v-if="jadwal" class="isian">
          Status
          <select v-model="isi.status" class="kolom">
            <option v-for="(s, nilai) in STATUS_JADWAL" :key="nilai" :value="nilai">
              {{ s.teks }}
            </option>
          </select>
        </label>
      </div>

      <p
        v-if="kapal && !jadwal"
        class="rounded-lg bg-surface-container-low px-4 py-3 text-body-sm text-on-surface-variant"
      >
        Kuota otomatis penuh: {{ angka(kapal.seatCapacity) }} kursi dan
        {{ angka(kapal.cargoCapacityKg) }} kg barang.
      </p>
      <p
        v-else-if="jadwal?._count.bookings"
        class="rounded-lg bg-secondary-fixed px-4 py-3 text-body-sm text-on-secondary-fixed"
      >
        Ada {{ jadwal._count.bookings }} pesanan di jadwal ini. Jam baru langsung terlihat di
        halaman pemesan, tapi aplikasi belum mengirim pemberitahuan.
      </p>

      <p
        v-if="error"
        class="rounded-lg bg-error-container px-4 py-3 text-body-md text-on-error-container"
        role="alert"
      >
        {{ error }}
      </p>

      <div class="flex flex-col-reverse gap-space-sm sm:flex-row">
        <button
          v-if="jadwal && !jadwal._count.bookings"
          type="button"
          class="tombol sm:mr-auto"
          :class="yakinHapus ? 'bahaya' : 'muda'"
          :disabled="menyimpan"
          @click="hapus"
        >
          {{ yakinHapus ? 'Ya, hapus jadwal' : 'Hapus' }}
        </button>
        <button type="button" class="tombol muda sm:ml-auto" :disabled="menyimpan" @click="tutup">
          Batal
        </button>
        <button type="submit" class="tombol" :disabled="menyimpan">
          {{ menyimpan ? 'Menyimpan...' : jadwal ? 'Simpan perubahan' : 'Tambah jadwal' }}
        </button>
      </div>
    </form>
  </dialog>
</template>

<style scoped>
@reference '../../assets/main.css';

.isian {
  @apply flex min-w-0 flex-col gap-1.5 text-label-md text-on-surface-variant;
}
.isian .kolom {
  @apply w-full min-w-0 px-3 py-2.5 text-body-md disabled:opacity-60;
}
select.kolom {
  cursor: pointer;
}
</style>
