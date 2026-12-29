<script setup>
import { onMounted, ref } from 'vue'
import AppFooter from '@/components/AppFooter.vue'
import AppHeader from '@/components/AppHeader.vue'
import ChatbotPanel from '@/components/ChatbotPanel.vue'
import GambarKapal from '@/components/GambarKapal.vue'
import ScheduleSearchForm from '@/components/ScheduleSearchForm.vue'
import { isiKartu } from '@/components/armada'
import { lintasan, muatLintasan } from '@/components/lintasan'
import { getArmada } from '@/services/scheduleService'

const keunggulan = [
  {
    icon: 'qr_code_scanner',
    label: 'Check-in',
    tanda: 'Tanpa kertas',
    judul: 'Boarding Instan QR Code',
    isi: 'Tunjukkan kode QR dari HP ke petugas di pelabuhan. Tidak perlu mencetak tiket.',
    kaki: 'QR terbit setelah bayar',
    ikonKaki: 'bolt',
  },
  {
    icon: 'event_seat',
    label: 'Kuota',
    tanda: 'Selalu terbaru',
    judul: 'Sisa Kursi Terlihat',
    isi: 'Cek sisa kursi dan kapasitas barang di setiap jadwal sebelum kamu memesan.',
    kaki: 'Langsung dari data jadwal',
    ikonKaki: 'monitoring',
  },
  {
    icon: 'package_2',
    label: 'Muatan',
    tanda: 'Satu akun',
    judul: 'Penumpang & Barang',
    isi: 'Pesan kursi atau kirim barang lewat kapal dari akun KapalKu yang sama.',
    kaki: 'Dihitung dari berat dan ukuran',
    ikonKaki: 'scale',
  },
  {
    icon: 'change_circle',
    label: 'Refund',
    tanda: '100% online',
    judul: 'Pembatalan & Refund',
    isi: 'Batal berangkat? Ajukan refund sendiri lewat riwayat pesanan.',
    kaki: 'Sebelum kapal berangkat',
    ikonKaki: 'currency_exchange',
  },
]

const armada = ref([])
const pesanArmada = ref('Memuat data kapal...')

onMounted(async () => {
  muatLintasan()
  try {
    armada.value = (await getArmada()).data.data.map(isiKartu)
    pesanArmada.value = 'Belum ada kapal.'
  } catch {
    pesanArmada.value = 'Data kapal belum bisa dimuat. Pastikan server menyala, lalu muat ulang.'
  }
})
</script>

<template>
  <div class="halaman-cari skala-layar min-h-screen bg-background text-on-surface">
    <AppHeader />

    <main>
      <!-- Hero + form pencarian -->
      <section class="relative overflow-hidden bg-primary pt-8 pb-14 text-on-primary lg:pt-10">
        <div class="pointer-events-none absolute inset-0 opacity-40" aria-hidden="true">
          <div
            class="absolute -top-40 -left-40 h-[600px] w-[600px] rounded-full bg-secondary/30 blur-[130px]"
          ></div>
          <div
            class="absolute top-1/3 right-0 h-[500px] w-[500px] rounded-full bg-on-tertiary-container/20 blur-[140px]"
          ></div>
        </div>
        <div class="titik pointer-events-none absolute inset-0 opacity-5" aria-hidden="true"></div>

        <div class="relative mx-auto max-w-6xl px-4 sm:px-6">
          <p
            class="inline-flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl bg-surface-container-lowest/10 px-4 py-2 text-label-md"
          >
            <span class="h-2 w-2 rounded-full bg-tertiary-fixed" aria-hidden="true"></span>
            <span class="text-tertiary-fixed uppercase">Jadwal terbaru</span>
            <span class="font-normal text-surface-variant"
              >Sisa kursi dan kapasitas barang diambil langsung dari sistem</span
            >
          </p>
          <h1 class="mt-5 text-display-hero-mobile lg:text-display-hero">
            Jelajahi Lautan Bersama KapalKu
          </h1>
          <p class="mt-3 max-w-2xl text-body-lg text-surface-variant">
            Pesan tiket kapal untuk penumpang dan barang antar pulau. Pilih pelabuhan, lalu lihat
            jadwal yang masih tersedia.
          </p>

          <ScheduleSearchForm class="mt-7" />

          <div v-if="lintasan.length" class="mt-6 flex flex-wrap items-center gap-2">
            <span
              class="mr-2 flex items-center gap-1.5 text-label-md text-surface-container-high uppercase"
            >
              <span class="material-symbols-outlined text-secondary-fixed" aria-hidden="true"
                >trending_up</span
              >
              Lintasan:
            </span>
            <router-link
              v-for="l in lintasan"
              :key="l.id"
              :to="l.to"
              class="group flex items-center gap-2 rounded-full bg-surface-container-lowest/10 px-3.5 py-1.5 text-label-md text-on-primary transition duration-200 hover:bg-surface-container-lowest/25 focus-visible:outline-2 focus-visible:outline-primary-fixed motion-safe:hover:-translate-y-0.5"
            >
              {{ l.asal }} → {{ l.tujuan }}
              <span class="rounded bg-secondary px-1.5 py-0.5 text-label-sm"
                >{{ l.kapal }} kapal</span
              >
            </router-link>
          </div>
        </div>
      </section>

      <!-- Keunggulan -->
      <section class="py-14 lg:py-20">
        <div class="mx-auto max-w-6xl px-4 sm:px-6">
          <div class="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div class="flex flex-col gap-2">
              <p
                class="flex items-center gap-2 text-label-md tracking-widest text-secondary uppercase"
              >
                <span class="h-1.5 w-6 rounded-full bg-secondary" aria-hidden="true"></span>
                Standar baru reservasi pelayaran
              </p>
              <h2 class="text-headline-xl-mobile text-primary lg:text-headline-xl">
                Keunggulan Berlayar Bersama KapalKu
              </h2>
            </div>
            <p class="max-w-md text-body-md text-on-surface-variant">
              Sistem digital yang dirancang untuk mengurangi antrean di loket pelabuhan.
            </p>
          </div>
          <ul class="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <li
              v-for="k in keunggulan"
              :key="k.judul"
              class="group flex flex-col rounded-2xl bg-surface-container-lowest p-7 shadow-sm transition duration-300 hover:shadow-xl motion-safe:hover:-translate-y-1"
            >
              <span
                class="flex h-14 w-14 items-center justify-center rounded-xl bg-surface-container-low text-secondary transition duration-300 group-hover:bg-primary group-hover:text-on-primary motion-safe:group-hover:scale-105"
                aria-hidden="true"
              >
                <span class="material-symbols-outlined">{{ k.icon }}</span>
              </span>
              <p class="mt-6 flex flex-wrap items-center gap-2 text-label-sm">
                <span class="text-secondary uppercase">{{ k.label }}</span>
                <span class="h-1 w-1 rounded-full bg-outline-variant" aria-hidden="true"></span>
                <span class="text-on-tertiary-fixed-variant">{{ k.tanda }}</span>
              </p>
              <h3 class="mt-2 text-headline-md text-primary">{{ k.judul }}</h3>
              <p class="mt-2 mb-6 text-body-md text-on-surface-variant">{{ k.isi }}</p>
              <p
                class="mt-auto flex items-center justify-between gap-2 border-t border-surface-container pt-4 text-label-sm text-on-surface-variant"
              >
                {{ k.kaki }}
                <span class="material-symbols-outlined text-secondary" aria-hidden="true">{{
                  k.ikonKaki
                }}</span>
              </p>
            </li>
          </ul>
        </div>
      </section>

      <!-- Armada -->
      <section id="armada" class="bg-surface-container-low py-14 lg:py-20">
        <div class="mx-auto max-w-6xl px-4 sm:px-6">
          <div class="mb-10 flex flex-col gap-2">
            <p
              class="flex items-center gap-2 text-label-md tracking-widest text-secondary uppercase"
            >
              <span class="material-symbols-outlined" aria-hidden="true">verified</span>
              Armada KapalKu
            </p>
            <h2 class="text-headline-xl-mobile text-primary lg:text-headline-xl">
              Armada Kapal &amp; Mitra Operator
            </h2>
            <p class="max-w-xl text-body-lg text-on-surface-variant">
              Kenali kapal, lintasan, dan jam berangkatnya sebelum memilih jadwal.
            </p>
          </div>

          <p
            v-if="!armada.length"
            class="rounded-xl bg-surface-container-lowest p-10 text-center text-body-lg text-on-surface-variant"
            role="status"
          >
            {{ pesanArmada }}
          </p>
          <ul v-else class="grid gap-8 lg:grid-cols-2">
            <li
              v-for="a in armada"
              :key="a.id"
              class="group flex flex-col overflow-hidden rounded-2xl bg-surface-container-lowest shadow-sm transition-shadow duration-300 hover:shadow-xl"
            >
              <div
                class="relative aspect-video overflow-hidden bg-primary-container sm:aspect-auto sm:h-88"
              >
                <img
                  v-if="a.foto"
                  :src="a.foto"
                  :alt="`Kapal ${a.nama}`"
                  loading="lazy"
                  class="h-full w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-105"
                  @error="a.foto = ''"
                />
                <GambarKapal
                  v-else
                  :nama="a.nama"
                  :bentuk="a.bentuk"
                  :warna="a.warna"
                  class="h-full w-full transition-transform duration-700 motion-safe:group-hover:scale-105"
                />
                <div
                  v-if="a.label"
                  class="absolute top-4 left-4 flex flex-wrap gap-2 text-label-sm"
                >
                  <span class="rounded-full bg-primary/80 px-3 py-1 text-on-primary">{{
                    a.label
                  }}</span>
                  <span
                    class="rounded-full px-3 py-1 text-white"
                    :class="a.langsung ? 'bg-[#166534]' : 'bg-secondary'"
                    >{{ a.tanda }}</span
                  >
                </div>
                <span
                  class="absolute right-4 bottom-4 rounded-lg bg-surface-container-lowest/90 px-3 py-1 text-label-md text-primary"
                  >Kapasitas {{ a.tempat }}</span
                >
              </div>
              <div class="flex flex-1 flex-col p-5 lg:p-8">
                <div class="flex items-start justify-between gap-4">
                  <div>
                    <h3 class="text-headline-lg text-primary">{{ a.nama }}</h3>
                    <p class="text-body-sm text-on-surface-variant">
                      {{ a.lintasan ? `Lintasan: ${a.lintasan}` : 'Belum ada jadwal' }}
                    </p>
                  </div>
                  <p
                    v-if="a.harga"
                    class="shrink-0 text-right text-label-sm text-on-surface-variant"
                  >
                    Mulai dari
                    <span class="block text-headline-md whitespace-nowrap text-[#C2410C]">{{
                      a.harga
                    }}</span>
                    per orang
                  </p>
                </div>
                <p v-if="a.isi" class="mt-3 text-body-md text-on-surface-variant">{{ a.isi }}</p>
                <ul class="my-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  <li
                    v-for="[ikon, teks] in a.rincian"
                    :key="teks"
                    class="flex items-center gap-2 rounded-lg bg-surface-container-low px-3 py-2 text-label-sm transition-colors hover:bg-surface-container-high"
                  >
                    <span class="material-symbols-outlined text-secondary" aria-hidden="true">{{
                      ikon
                    }}</span>
                    {{ teks }}
                  </li>
                </ul>
                <div
                  class="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-surface-container pt-4"
                >
                  <span
                    v-if="a.catatan"
                    class="flex items-center gap-1.5 text-body-sm text-on-surface-variant"
                  >
                    <span class="material-symbols-outlined text-secondary" aria-hidden="true"
                      >schedule</span
                    >
                    {{ a.catatan }}
                  </span>
                  <router-link
                    :to="{ name: 'schedule-result' }"
                    class="panah flex items-center gap-1 rounded-lg bg-surface-container-low px-4 py-2 text-label-lg text-secondary transition duration-200 hover:bg-secondary hover:text-on-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
                  >
                    Lihat Jadwal
                    <span
                      class="material-symbols-outlined transition-transform duration-200"
                      aria-hidden="true"
                      >chevron_right</span
                    >
                  </router-link>
                </div>
              </div>
            </li>
          </ul>

          <ul
            v-if="armada.length"
            class="mt-12 flex flex-wrap items-center justify-around gap-6 rounded-xl bg-surface-container-lowest p-6"
          >
            <li
              v-for="a in armada"
              :key="a.id"
              class="flex items-center gap-2 text-headline-sm text-primary opacity-80 transition-opacity hover:opacity-100"
            >
              <span class="material-symbols-outlined text-secondary" aria-hidden="true">{{
                a.ikon
              }}</span>
              {{ a.nama }}
            </li>
          </ul>
        </div>
      </section>
    </main>

    <AppFooter />

    <ChatbotPanel />
  </div>
</template>

<style scoped>
@reference '../../assets/main.css';

/* Halaman ini lebih lebar dari halaman login, sesuai desain Figma */
.halaman-cari {
  --container-6xl: 88rem;
}
.titik {
  background-image: radial-gradient(circle at 2px 2px, #fff 1px, transparent 0);
  background-size: 32px 32px;
}
@media (prefers-reduced-motion: no-preference) {
  .panah:hover .material-symbols-outlined {
    transform: translateX(4px);
  }
}
@media (min-width: 2200px) and (min-height: 1100px) {
  .halaman-cari {
    --container-6xl: 104rem;
  }
}
</style>
