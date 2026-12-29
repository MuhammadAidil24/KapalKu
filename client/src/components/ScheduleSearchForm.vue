<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getPorts } from '@/services/scheduleService'

const route = useRoute()
const router = useRouter()

const jenis = [
  { nilai: 'PENUMPANG', label: 'Penumpang', icon: 'person' },
  { nilai: 'BARANG', label: 'Muatan Barang', icon: 'local_shipping' },
]

// Nilai awal diambil dari URL, supaya isian tidak hilang saat pencarian diubah
const type = ref(route.query.type === 'BARANG' ? 'BARANG' : 'PENUMPANG')
const origin = ref(Number(route.query.origin) || '')
const destination = ref(Number(route.query.destination) || '')
const date = ref(route.query.date || '')
const jumlah = ref(Math.max(1, Number(route.query.jumlah) || 1)) // orang, atau kg untuk barang

const ports = ref([])
const loading = ref(true)
const errorMsg = ref('')

// Tanggal hari ini format YYYY-MM-DD di zona waktu WIB
const hariIni = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' })

// Pelabuhan asal tidak boleh muncul lagi di pilihan tujuan
const pilihanTujuan = computed(() => ports.value.filter((p) => p.id !== origin.value))

async function muatPelabuhan() {
  loading.value = true
  errorMsg.value = ''
  try {
    const res = await getPorts()
    ports.value = res.data.data
  } catch {
    errorMsg.value = 'Daftar pelabuhan gagal dimuat. Pastikan server menyala, lalu coba lagi.'
  } finally {
    loading.value = false
  }
}

function gantiJenis() {
  jumlah.value = 1
}

function gantiAsal() {
  if (destination.value === origin.value) destination.value = ''
}

function tukar() {
  ;[origin.value, destination.value] = [destination.value, origin.value]
}

function cari() {
  // tanggal kosong = tampilkan semua tanggal
  const query = {
    origin: origin.value,
    destination: destination.value,
    type: type.value,
    jumlah: jumlah.value,
  }
  if (date.value) query.date = date.value
  router.push({ name: 'schedule-result', query })
}

onMounted(muatPelabuhan)
</script>

<template>
  <form
    class="rounded-2xl bg-surface-container-lowest p-5 text-on-surface shadow-2xl lg:p-7"
    @submit.prevent="cari"
  >
    <div class="border-b border-surface-container pb-5">
      <fieldset class="flex w-full rounded-xl bg-surface-container-low p-1.5 sm:w-fit">
        <legend class="sr-only">Jenis pemesanan</legend>
        <label
          v-for="j in jenis"
          :key="j.nilai"
          class="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg px-2 py-2 text-label-lg sm:px-4 whitespace-nowrap text-on-surface-variant transition duration-200 hover:text-secondary has-checked:bg-surface-container-lowest has-checked:text-primary has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-secondary"
        >
          <input
            v-model="type"
            type="radio"
            name="jenis"
            :value="j.nilai"
            class="sr-only"
            @change="gantiJenis"
          />
          <span class="material-symbols-outlined max-sm:hidden" aria-hidden="true">{{
            j.icon
          }}</span>
          {{ j.label }}
        </label>
      </fieldset>
    </div>

    <div class="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-12">
      <!-- Asal & tujuan -->
      <div
        class="relative grid gap-3 rounded-xl bg-surface-container-low p-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:gap-2 md:col-span-2 lg:col-span-7"
      >
        <div class="flex min-w-0 flex-col gap-2">
          <label for="cariAsal" class="judul"
            ><span class="ikon" aria-hidden="true">anchor</span>Pelabuhan asal</label
          >
          <select
            id="cariAsal"
            v-model="origin"
            required
            :disabled="loading"
            class="kolom"
            @change="gantiAsal"
          >
            <option value="" disabled>{{ loading ? 'Memuat...' : 'Pilih asal' }}</option>
            <option v-for="p in ports" :key="p.id" :value="p.id">{{ p.name }}, {{ p.city }}</option>
          </select>
        </div>
        <button
          type="button"
          aria-label="Tukar asal dan tujuan"
          class="tukar flex h-8 w-8 items-center justify-center self-end justify-self-center rounded-full bg-surface-container-lowest text-secondary shadow-sm transition duration-200 hover:bg-secondary hover:text-on-secondary hover:shadow-md focus-visible:outline-2 focus-visible:outline-secondary sm:mb-2"
          @click="tukar"
        >
          <span
            class="material-symbols-outlined text-[18px]! transition-transform duration-300 max-sm:rotate-90"
            aria-hidden="true"
            >sync_alt</span
          >
        </button>
        <div class="flex min-w-0 flex-col gap-2">
          <label for="cariTujuan" class="judul"
            ><span class="ikon" aria-hidden="true">location_on</span>Pelabuhan tujuan</label
          >
          <select id="cariTujuan" v-model="destination" required :disabled="loading" class="kolom">
            <option value="" disabled>{{ loading ? 'Memuat...' : 'Pilih tujuan' }}</option>
            <option v-for="p in pilihanTujuan" :key="p.id" :value="p.id">
              {{ p.name }}, {{ p.city }}
            </option>
          </select>
        </div>
      </div>

      <div
        class="flex min-w-0 flex-col gap-2 rounded-xl bg-surface-container-low p-3 lg:col-span-3"
      >
        <label for="cariTanggal" class="judul"
          ><span class="ikon" aria-hidden="true">calendar_today</span>Tanggal (opsional)</label
        >
        <input id="cariTanggal" v-model="date" type="date" :min="hariIni" class="kolom" />
      </div>

      <div
        class="flex min-w-0 flex-col gap-2 rounded-xl bg-surface-container-low p-3 lg:col-span-2"
      >
        <label for="cariJumlah" class="judul">
          <span class="ikon" aria-hidden="true">{{ type === 'BARANG' ? 'scale' : 'group' }}</span>
          {{ type === 'BARANG' ? 'Berat (kg)' : 'Penumpang' }}
        </label>
        <input
          id="cariJumlah"
          v-model.number="jumlah"
          type="number"
          min="1"
          step="1"
          required
          class="kolom"
        />
      </div>
    </div>

    <div class="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <p class="flex items-center gap-2 text-body-md text-on-surface-variant">
        <span class="material-symbols-outlined text-secondary" aria-hidden="true">info</span>
        Kosongkan tanggal untuk melihat semua jadwal.
      </p>
      <button
        type="submit"
        :disabled="loading || !!errorMsg"
        class="cari flex items-center justify-center gap-3 rounded-xl bg-[#F97316] px-8 py-3.5 text-headline-sm whitespace-nowrap text-white transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary enabled:hover:bg-[#EA580C] enabled:hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 motion-safe:enabled:hover:-translate-y-0.5 motion-safe:enabled:active:translate-y-0 motion-safe:enabled:active:scale-[0.98]"
      >
        <span
          class="jangkar material-symbols-outlined transition-transform duration-200"
          aria-hidden="true"
          >anchor</span
        >
        Cari Jadwal Kapal
        <span
          class="maju material-symbols-outlined transition-transform duration-200"
          aria-hidden="true"
          >arrow_forward</span
        >
      </button>
    </div>

    <p
      v-if="errorMsg"
      role="alert"
      class="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-error-container px-3.5 py-2.5 text-body-md text-on-error-container"
    >
      {{ errorMsg }}
      <button type="button" class="font-semibold underline" @click="muatPelabuhan">
        Coba lagi
      </button>
    </p>
  </form>
</template>

<style scoped>
@reference '../assets/main.css';

.judul {
  @apply flex items-center gap-1.5 text-label-sm text-on-surface-variant uppercase;
}
.kolom {
  @apply h-12 w-full min-w-0 cursor-pointer truncate rounded-lg bg-surface-container-lowest px-3 text-body-lg font-semibold text-primary ring-1 ring-transparent transition duration-200;
}
.kolom:hover:enabled {
  @apply ring-secondary-container;
}
.kolom:focus {
  @apply outline-2 outline-secondary;
}
.kolom:disabled {
  @apply cursor-wait opacity-60;
}
.ikon {
  font-family: 'Material Symbols Outlined';
  font-size: 18px;
  line-height: 1;
  font-weight: normal;
  letter-spacing: normal;
  text-transform: none;
  font-feature-settings: 'liga';
  @apply text-secondary;
}
@media (prefers-reduced-motion: no-preference) {
  .tukar:hover .material-symbols-outlined {
    rotate: 180deg;
  }
  .cari:hover .jangkar {
    transform: rotate(12deg);
  }
  .cari:hover .maju {
    transform: translateX(4px);
  }
}
</style>
