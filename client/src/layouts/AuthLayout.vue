<script setup>
import AppFooter from '@/components/AppFooter.vue'
import AppHeader from '@/components/AppHeader.vue'

// Pembungkus halaman Login & Register, mengikuti desain Figma:
// header, kartu dua panel (info di kiri, form di kanan), lalu footer.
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
  <div class="skala-layar flex min-h-screen flex-col bg-background text-on-surface">
    <AppHeader />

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
                Satu Akun untuk Jelajah Laut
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
              :to="{ ...tab.to, query: $route.query }"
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

    <AppFooter />
  </div>
</template>

<style scoped>
a:focus-visible {
  outline: 2px solid var(--color-secondary);
  outline-offset: 2px;
}
</style>
