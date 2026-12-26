<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import FormJadwal from '@/components/admin/FormJadwal.vue'
import PesanSingkat from '@/components/admin/PesanSingkat.vue'
import AdminLayout from '@/layouts/AdminLayout.vue'
import { getSchedulesOn, getScheduleWeek, setScheduleStatus } from '@/services/adminService'
import {
  awalMinggu,
  geserHari,
  kota,
  kursiTerisi,
  labelJadwal,
  persen,
  pesanError,
  STATUS_JADWAL,
} from '@/utils/admin'
import { angka, hariLengkap, jam, kunciTanggal, rupiah } from '@/utils/format'

const route = useRoute()
const router = useRouter()
const pesan = ref(null)

/* ---------- 1. Tanggal, disimpan di alamat halaman (?tanggal=) ---------- */
const hariIni = kunciTanggal(new Date())
const tanggal = computed(() =>
  /^\d{4}-\d{2}-\d{2}$/.test(route.query.tanggal) ? route.query.tanggal : hariIni,
)
const pilihTanggal = (t) => t && router.replace({ query: { tanggal: t } })
const senin = computed(() => awalMinggu(tanggal.value))

/* ---------- 2. Jadwal di tanggal itu & jumlah jadwal seminggu ---------- */
const jadwal = ref([])
const minggu = ref([])
const memuat = ref(true)
const error = ref('')

async function muat() {
  const diminta = tanggal.value
  memuat.value = true
  error.value = ''
  try {
    const [hari, tujuhHari] = await Promise.all([
      getSchedulesOn(diminta),
      getScheduleWeek(senin.value),
    ])
    if (diminta !== tanggal.value) return // keburu pindah tanggal
    jadwal.value = hari.data.data.items
    minggu.value = tujuhHari.data.data
  } catch (err) {
    if (diminta === tanggal.value) error.value = pesanError(err)
  } finally {
    if (diminta === tanggal.value) memuat.value = false
  }
}
watch(tanggal, muat)

const namaHari = (t, opsi) =>
  new Date(`${t}T00:00:00Z`).toLocaleDateString('id-ID', { timeZone: 'UTC', ...opsi })

/* ---------- 3. Filter ---------- */
const kapal = ref('')
const arah = ref('')
const status = ref('')
const unik = (daftar) => [...new Set(daftar)].sort()
const daftarKapal = computed(() => unik(jadwal.value.map((j) => j.ship.name)))
const daftarArah = computed(() => unik(jadwal.value.map((j) => kota(j.route))))
const tampil = computed(() =>
  jadwal.value.filter(
    (j) =>
      (!kapal.value || j.ship.name === kapal.value) &&
      (!arah.value || kota(j.route) === arah.value) &&
      (!status.value || j.status === status.value),
  ),
)
const adaFilter = computed(() => kapal.value || arah.value || status.value)
function hapusFilter() {
  kapal.value = arah.value = status.value = ''
}
const transit = ({ route: r, transitAt }) =>
  r.transitVehicle &&
  `Transit ${r.transitVehicle.toLowerCase()}, lanjut ${jam(transitAt)} dari ${r.transitTo || r.transitFrom}`

/* ---------- 4. Tambah, ubah, dan batalkan ---------- */
const form = ref(null)
function tersimpan({ judul, isi, waktu }) {
  pesan.value.tampilkan(judul, isi)
  const t = kunciTanggal(waktu)
  if (t === tanggal.value) muat()
  else pilihTanggal(t) // tampilkan hari jadwal yang baru disimpan
}

const jendela = ref(null)
const dibatalkan = ref(null)
const memproses = ref(false)
async function tanyaBatal(j) {
  dibatalkan.value = j
  await nextTick()
  jendela.value.showModal()
}
async function batalkan() {
  if (memproses.value) return
  memproses.value = true
  const { id, ship, departureAt } = dibatalkan.value
  try {
    await setScheduleStatus(id, 'CANCELLED')
    pesan.value.tampilkan('Jadwal dibatalkan', `${ship.name}, ${jam(departureAt)} WIB`)
    muat()
  } catch (err) {
    pesan.value.tampilkan('Gagal membatalkan', pesanError(err), true)
  } finally {
    memproses.value = false
    jendela.value.close()
  }
}

onMounted(() => {
  muat()
  // Tombol "Tambah Jadwal" di dashboard membuka halaman ini dengan ?tambah=1
  if (route.query.tambah) {
    form.value.buka(null, tanggal.value)
    pilihTanggal(tanggal.value)
  }
})
</script>

<template>
  <AdminLayout>
    <div class="flex flex-col gap-space-lg">
      <!-- Judul -->
      <section
        class="kartu flex flex-col justify-between gap-space-md p-space-lg md:flex-row md:items-center"
      >
        <div>
          <h1 class="text-headline-lg text-primary">Jadwal Pelayaran</h1>
          <p class="text-body-md text-on-surface-variant">
            Tambah, ubah, atau batalkan keberangkatan. Perubahan langsung tampil di pencarian tiket.
          </p>
        </div>
        <button type="button" class="tombol" @click="form.buka(null, tanggal)">
          <span class="ikon material-symbols-outlined" aria-hidden="true">add_circle</span>
          Tambah Jadwal
        </button>
      </section>

      <!-- Pilih hari -->
      <section class="kartu p-space-md" aria-label="Pilih tanggal">
        <div class="mb-space-md flex flex-wrap items-center justify-between gap-space-sm">
          <div class="flex items-center gap-1">
            <button
              type="button"
              class="aksi"
              aria-label="Minggu sebelumnya"
              @click="pilihTanggal(geserHari(tanggal, -7))"
            >
              <span class="ikon material-symbols-outlined" aria-hidden="true">chevron_left</span>
            </button>
            <button
              type="button"
              class="aksi"
              aria-label="Minggu berikutnya"
              @click="pilihTanggal(geserHari(tanggal, 7))"
            >
              <span class="ikon material-symbols-outlined" aria-hidden="true">chevron_right</span>
            </button>
            <strong class="ml-2 text-headline-sm text-primary">{{
              namaHari(tanggal, { month: 'long', year: 'numeric' })
            }}</strong>
          </div>
          <div class="flex items-center gap-2">
            <button
              type="button"
              class="aksi"
              :disabled="tanggal === hariIni"
              @click="pilihTanggal(hariIni)"
            >
              Hari ini
            </button>
            <input
              :value="tanggal"
              type="date"
              class="kolom px-3 py-2 text-label-md"
              aria-label="Pilih tanggal"
              @change="pilihTanggal($event.target.value)"
            />
          </div>
        </div>
        <div class="grid grid-cols-4 gap-2 sm:grid-cols-7">
          <button
            v-for="(h, i) in minggu"
            :key="i"
            type="button"
            class="hari"
            :aria-pressed="h.date === tanggal"
            @click="pilihTanggal(h.date)"
          >
            <span class="text-label-sm uppercase">{{
              h.date === hariIni ? 'Hari ini' : namaHari(h.date, { weekday: 'short' })
            }}</span>
            <span class="text-headline-md">{{ namaHari(h.date, { day: 'numeric' }) }}</span>
            <span class="text-label-sm"
              >{{ h.trips }} jadwal<template v-if="h.cancelled"
                >, {{ h.cancelled }} batal</template
              ></span
            >
          </button>
        </div>
      </section>

      <!-- Filter -->
      <section
        class="kartu grid gap-space-sm p-space-md sm:grid-cols-3 xl:flex xl:items-center"
        aria-label="Filter jadwal"
      >
        <select v-model="kapal" class="kolom pilih" aria-label="Kapal">
          <option value="">Semua kapal</option>
          <option v-for="k in daftarKapal" :key="k">{{ k }}</option>
        </select>
        <select v-model="arah" class="kolom pilih" aria-label="Rute">
          <option value="">Semua rute</option>
          <option v-for="a in daftarArah" :key="a">{{ a }}</option>
        </select>
        <select v-model="status" class="kolom pilih" aria-label="Status">
          <option value="">Semua status</option>
          <option v-for="(s, nilai) in STATUS_JADWAL" :key="nilai" :value="nilai">
            {{ s.teks }}
          </option>
        </select>
        <p class="text-body-sm text-on-surface-variant sm:col-span-3 xl:ml-auto">
          {{ hariLengkap(`${tanggal}T12:00:00+07:00`) }}, {{ tampil.length }} jadwal
        </p>
      </section>

      <!-- Tabel. Di HP & tablet tiap baris berubah jadi kartu -->
      <section class="kartu overflow-hidden" :aria-busy="memuat">
        <div v-if="error" class="kosong text-error" role="alert">
          <span class="material-symbols-outlined" aria-hidden="true">error</span>
          {{ error }}
          <button type="button" class="tombol muda" @click="muat">Coba lagi</button>
        </div>
        <p v-else-if="memuat && !jadwal.length" class="kosong">Memuat jadwal...</p>
        <div v-else-if="!tampil.length" class="kosong">
          <span class="material-symbols-outlined" aria-hidden="true">event_busy</span>
          {{ adaFilter ? 'Tidak ada jadwal yang cocok.' : 'Belum ada jadwal di tanggal ini.' }}
          <button v-if="adaFilter" type="button" class="tombol muda" @click="hapusFilter">
            Hapus filter
          </button>
        </div>
        <table
          v-else
          class="w-full text-left text-body-sm transition-opacity"
          :class="memuat && 'opacity-50'"
        >
          <thead>
            <tr class="bg-surface-container-low text-label-sm text-on-surface-variant uppercase">
              <th>Jam (WIB)</th>
              <th>Kapal & Rute</th>
              <th>Kursi Terisi</th>
              <th>Kuota Barang</th>
              <th class="text-right">Tarif</th>
              <th class="text-center">Status</th>
              <th class="text-center">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="j in tampil" :key="j.id">
              <td>
                <strong class="utama whitespace-nowrap"
                  >{{ jam(j.departureAt) }} - {{ jam(j.arrivalAt) }}</strong
                >
                <span v-if="kunciTanggal(j.arrivalAt) !== tanggal" class="kecil"
                  >Tiba besoknya</span
                >
              </td>
              <td>
                <strong class="utama text-secondary">{{ j.ship.name }}</strong>
                <span class="block">{{ kota(j.route) }}</span>
                <span v-if="transit(j)" class="kecil">{{ transit(j) }}</span>
              </td>
              <td class="lg:w-40">
                <strong class="utama"
                  >{{ kursiTerisi(j) }} / {{ j.ship.seatCapacity }} kursi</strong
                >
                <span class="jalur"
                  ><span
                    :style="{ width: `${persen(kursiTerisi(j), j.ship.seatCapacity)}%` }"
                  ></span
                ></span>
                <span class="kecil">{{ j._count.bookings }} pesanan</span>
              </td>
              <td>
                <strong class="utama whitespace-nowrap">{{ angka(j.availableCargoKg) }} kg</strong>
                <span class="kecil">sisa dari {{ angka(j.ship.cargoCapacityKg) }} kg</span>
              </td>
              <td class="lg:text-right">
                <strong class="utama whitespace-nowrap">{{ rupiah(j.route.basePrice) }}</strong>
              </td>
              <td class="lg:text-center">
                <span class="lencana" :class="labelJadwal(j).warna">{{ labelJadwal(j).teks }}</span>
              </td>
              <td>
                <div class="flex gap-1.5 lg:justify-center">
                  <button
                    type="button"
                    class="aksi"
                    :aria-label="`Ubah jadwal ${j.ship.name} ${jam(j.departureAt)}`"
                    @click="form.buka(j)"
                  >
                    <span class="ikon material-symbols-outlined" aria-hidden="true"
                      >edit_calendar</span
                    >
                    Ubah
                  </button>
                  <button
                    v-if="['ON_TIME', 'DELAYED'].includes(j.status)"
                    type="button"
                    class="aksi tolak"
                    title="Batalkan jadwal"
                    :aria-label="`Batalkan jadwal ${j.ship.name} ${jam(j.departureAt)}`"
                    @click="tanyaBatal(j)"
                  >
                    <span class="ikon material-symbols-outlined" aria-hidden="true">cancel</span>
                    <span class="lg:hidden">Batalkan</span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>

    <FormJadwal ref="form" @tersimpan="tersimpan" />

    <dialog
      ref="jendela"
      class="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-surface-container-lowest p-space-lg text-on-surface shadow-xl backdrop:bg-primary/60 backdrop:backdrop-blur-sm"
      aria-labelledby="judulBatal"
      @click.self="jendela.close()"
      @close="dibatalkan = null"
    >
      <template v-if="dibatalkan">
        <h2 id="judulBatal" class="text-headline-sm text-primary">Batalkan jadwal ini?</h2>
        <p class="mt-2 text-body-md">
          {{ dibatalkan.ship.name }}, {{ kota(dibatalkan.route) }},
          {{ hariLengkap(dibatalkan.departureAt) }} pukul {{ jam(dibatalkan.departureAt) }} WIB.
        </p>
        <p
          class="mt-3 rounded-lg bg-error-container px-4 py-3 text-body-md text-on-error-container"
        >
          {{
            dibatalkan._count.bookings
              ? `Ada ${dibatalkan._count.bookings} pesanan di jadwal ini. Pemesan yang sudah bayar bisa minta refund 100% dari Riwayat Pesanan, tapi aplikasi belum mengirim pemberitahuan ke mereka.`
              : 'Jadwal ini tidak akan muncul lagi di pencarian tiket.'
          }}
        </p>
        <div class="mt-space-lg flex flex-col-reverse gap-space-sm sm:flex-row sm:justify-end">
          <button type="button" class="tombol muda" :disabled="memproses" @click="jendela.close()">
            Kembali
          </button>
          <button type="button" class="tombol bahaya" :disabled="memproses" @click="batalkan">
            {{ memproses ? 'Memproses...' : 'Ya, batalkan' }}
          </button>
        </div>
      </template>
    </dialog>

    <PesanSingkat ref="pesan" />
  </AdminLayout>
</template>

<style scoped>
@reference '../../assets/main.css';

.hari {
  @apply flex cursor-pointer flex-col items-center rounded-lg bg-surface-container-low px-1 py-2.5 text-on-surface-variant transition duration-200 hover:bg-surface-container-high hover:shadow-sm aria-pressed:bg-primary aria-pressed:text-on-primary motion-safe:hover:-translate-y-0.5;
}
.pilih {
  @apply min-w-0 cursor-pointer px-3 py-2.5 text-label-md;
}
</style>
