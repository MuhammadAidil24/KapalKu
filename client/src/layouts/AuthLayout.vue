<script setup>
import { ref } from 'vue'
import AppLogo from '@/components/AppLogo.vue'

const menuTerbuka = ref(false) // menu garis tiga di HP

// Pembungkus halaman Login & Register, mengikuti desain Figma:
// header, kartu dua panel (info di kiri, form di kanan), lalu footer.
const menu = [
  { label: 'Cari Tiket', to: { name: 'search-schedule' } },
  { label: 'Jadwal Keberangkatan', to: { name: 'schedule-result' } },
]

const tabs = [
  { label: 'Masuk Akun', to: { name: 'login' } },
  { label: 'Daftar Akun Baru', to: { name: 'register' } },
]

const fitur = [
  {
    icon: 'confirmation_number',
    judul: 'Tiket Penumpang & Barang',
    isi: 'Pesan kursi atau kirim barang dari satu akun yang sama.',
  },
  {
    icon: 'qr_code_2',
    judul: 'E-Tiket dengan Kode QR',
    isi: 'Kode QR terbit setelah pembayaran, lalu dipindai petugas saat naik kapal.',
  },
  {
    icon: 'history',
    judul: 'Riwayat & Refund',
    isi: 'Pantau status pesanan dan ajukan refund sebelum kapal berangkat.',
  },
]
</script>

<template>
  <div class="auth-page flex min-h-screen flex-col bg-background text-on-surface">
    <header class="bg-surface-container-lowest shadow-[0_1px_8px_rgba(15,41,66,0.06)]">
      <div
        class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-10 px-4 sm:px-6 lg:h-20"
      >
        <router-link
          :to="{ name: 'search-schedule' }"
          class="group flex items-center gap-2.5 rounded text-primary"
          ><AppLogo class="logo h-10 w-10 shrink-0" /><span class="flex flex-col">
            <span class="text-headline-sm text-primary">KapalKu</span>
            <span class="text-label-sm uppercase text-secondary">Maritime Express</span></span
          >
        </router-link>
        <nav aria-label="Menu utama" class="-mr-3 hidden items-center gap-1 md:flex">
          <router-link
            v-for="item in menu"
            :key="item.label"
            :to="item.to"
            class="relative after:absolute after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:transition-transform after:duration-300 hover:after:scale-x-100 focus-visible:after:scale-x-100 rounded px-3 py-2 text-label-lg text-on-surface-variant transition-colors after:inset-x-3 after:bottom-0 after:bg-secondary hover:text-secondary"
          >
            {{ item.label }}
          </router-link>
        </nav>

        <button
          type="button"
          class="-mr-2 flex h-11 w-11 items-center justify-center rounded-lg text-primary transition hover:bg-surface-container-low hover:text-secondary focus-visible:outline-2 focus-visible:outline-secondary motion-safe:active:scale-95 md:hidden"
          aria-controls="menuHp"
          :aria-expanded="menuTerbuka"
          :aria-label="menuTerbuka ? 'Tutup menu' : 'Buka menu'"
          @click="menuTerbuka = !menuTerbuka"
        >
          <span class="material-symbols-outlined" aria-hidden="true">
            {{ menuTerbuka ? 'close' : 'menu' }}
          </span>
        </button>
      </div>

      <nav
        v-show="menuTerbuka"
        id="menuHp"
        aria-label="Menu utama"
        class="flex flex-col border-t border-surface-container-high px-2 py-2 md:hidden"
      >
        <router-link
          v-for="item in menu"
          :key="item.label"
          :to="item.to"
          class="rounded-lg px-3 py-3 text-body-lg font-semibold text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-secondary"
        >
          {{ item.label }}
        </router-link>
      </nav>
    </header>

    <main class="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:py-10">
      <div
        class="grid overflow-hidden rounded-xl bg-surface-container-lowest shadow-[0_8px_30px_rgba(15,41,66,0.10)] lg:grid-cols-[5fr_7fr]"
      >
        <!-- Panel info: di HP tampil di bawah form, supaya form langsung kelihatan -->
        <aside
          class="relative order-last overflow-hidden bg-primary p-6 text-on-primary sm:p-10 lg:order-first"
        >
          <!-- Garis ombak dekoratif -->
          <svg
            class="absolute inset-0 h-full w-full text-on-primary-fixed-variant opacity-50"
            viewBox="0 0 400 600"
            preserveAspectRatio="none"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              v-for="y in [470, 510, 550]"
              :key="y"
              :d="`M0 ${y}q50-28 100 0t100 0 100 0 100 0`"
              vector-effect="non-scaling-stroke"
            />
          </svg>

          <div class="relative flex flex-col gap-8">
            <div class="flex flex-col gap-3">
              <p class="text-headline-xl-mobile text-balance lg:text-headline-xl">
                Satu Akun untuk Jelajah Laut Nusantara
              </p>
              <p class="text-body-lg text-primary-fixed-dim">
                Pesan tiket kapal dan simpan e-tiket tanpa perlu antre di loket.
              </p>
            </div>

            <ul class="flex flex-col gap-3">
              <li
                v-for="item in fitur"
                :key="item.judul"
                class="group flex gap-3.5 rounded-lg bg-primary-container p-4 ring-1 ring-transparent transition duration-300 hover:ring-on-primary-container motion-safe:hover:translate-x-1.5"
              >
                <span
                  class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-on-primary-fixed-variant text-tertiary-fixed transition duration-300 group-hover:bg-tertiary-fixed group-hover:text-primary motion-safe:group-hover:scale-110"
                  aria-hidden="true"
                >
                  <span class="material-symbols-outlined text-[20px]">{{ item.icon }}</span>
                </span>
                <div class="flex flex-col gap-0.5">
                  <h2 class="text-body-lg font-semibold">{{ item.judul }}</h2>
                  <p class="text-body-md text-primary-fixed-dim">{{ item.isi }}</p>
                </div>
              </li>
            </ul>
          </div>
        </aside>

        <section class="flex flex-col gap-7 p-5 sm:p-10">
          <nav
            aria-label="Masuk atau daftar"
            class="flex rounded-lg bg-surface-container-low p-1 sm:self-start"
          >
            <router-link
              v-for="tab in tabs"
              :key="tab.label"
              :to="tab.to"
              class="flex-1 whitespace-nowrap rounded-md px-3 py-2.5 text-center text-label-lg text-on-surface-variant transition duration-200 hover:bg-surface-container-high hover:text-primary sm:px-5"
              exact-active-class="!bg-surface-container-lowest !text-primary shadow-sm"
            >
              {{ tab.label }}
            </router-link>
          </nav>
          <slot />
        </section>
      </div>
    </main>

    <footer class="bg-primary text-on-primary">
      <div
        class="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between"
      >
        <div class="flex flex-col gap-1">
          <span class="flex items-center gap-2.5 text-headline-sm"
            ><AppLogo gelap class="h-9 w-9 shrink-0" />KapalKu</span
          >
          <p class="text-body-md text-primary-fixed-dim">
            Reservasi tiket kapal untuk penumpang dan barang.
          </p>
        </div>
        <nav aria-label="Menu footer" class="flex flex-wrap gap-x-6 gap-y-2">
          <router-link
            v-for="item in menu"
            :key="item.label"
            :to="item.to"
            class="relative after:absolute after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:transition-transform after:duration-300 hover:after:scale-x-100 focus-visible:after:scale-x-100 py-1 text-body-md text-primary-fixed-dim transition-colors after:inset-x-0 after:bottom-0 after:bg-secondary-container hover:text-on-primary"
          >
            {{ item.label }}
          </router-link>
        </nav>
      </div>
    </footer>
  </div>
</template>

<style scoped>
/* Ukuran menyesuaikan layar. Tailwind mengambil jarak & ukuran huruf dari variabel
   ini, jadi cukup ganti nilainya di sini dan seluruh halaman ikut berubah. */

/* Laptop (layar lebar tapi pendek, misal 1366x768): versi ringkas */
@media (min-width: 1024px) and (max-height: 820px) {
  .auth-page {
    --spacing: 0.2rem;
    --container-6xl: 62rem;
    --text-headline-xl: 28px;
    --text-headline-xl--line-height: 34px;
    --text-headline-lg: 24px;
    --text-headline-lg--line-height: 30px;
    --text-body-lg: 15px;
    --text-body-lg--line-height: 22px;
    --text-body-md: 13px;
    --text-body-md--line-height: 19px;
  }
}

/* Monitor besar (misal 2560x1440): versi lebih besar */
@media (min-width: 2200px) and (min-height: 1100px) {
  .auth-page {
    --spacing: 0.3rem;
    --container-6xl: 88rem;
    --text-headline-xl: 44px;
    --text-headline-xl--line-height: 54px;
    --text-headline-lg: 34px;
    --text-headline-lg--line-height: 42px;
    --text-body-lg: 19px;
    --text-body-lg--line-height: 30px;
    --text-body-md: 17px;
    --text-body-md--line-height: 26px;
    --text-label-lg: 17px;
    --text-label-lg--line-height: 24px;
  }
}

/* Logo mengayun seperti kapal kena ombak saat disentuh kursor */
@media (prefers-reduced-motion: no-preference) {
  .group:hover .logo {
    animation: ayun 1.2s ease-in-out;
  }
}

@keyframes ayun {
  25% {
    transform: rotate(-9deg);
  }
  50% {
    transform: rotate(7deg);
  }
  75% {
    transform: rotate(-4deg);
  }
}

a:focus-visible {
  outline: 2px solid var(--color-secondary);
  outline-offset: 2px;
}

aside a:focus-visible,
footer a:focus-visible {
  outline-color: var(--color-primary-fixed);
}
</style>
