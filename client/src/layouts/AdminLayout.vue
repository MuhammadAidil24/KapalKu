<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppLogo from '@/components/AppLogo.vue'
import { useAuthStore } from '@/stores/auth'
import { useRefundStore } from '@/stores/refund'
import { hariLengkap } from '@/utils/format'

// Kerangka semua halaman admin: menu samping dan bar atas. Isi halaman masuk lewat <slot>
const auth = useAuthStore()
const refund = useRefundStore()
const route = useRoute()
const router = useRouter()

const menu = [
  { label: 'Dashboard Utama', icon: 'dashboard', name: 'admin-dashboard' },
  { label: 'Payment View', icon: 'receipt_long', name: 'admin-payment' },
  { label: 'Persetujuan Refund', icon: 'currency_exchange', name: 'admin-refund' },
  { label: 'Schedule View', icon: 'calendar_month', name: 'admin-schedule' },
]
const armada = [
  ['KM Jelatik', 'Langsung'],
  ['Nagaline', 'Transit bus'],
  ['Meranti Express', 'Transit mobil'],
  ['Verando', 'Transit mobil'],
]

// Di HP & tablet menu samping disembunyikan dan dibuka lewat tombol garis tiga
const menuTerbuka = ref(false)
const tekanEsc = (e) => {
  if (e.key === 'Escape') menuTerbuka.value = false
}
watch(
  () => route.fullPath,
  () => (menuTerbuka.value = false),
)

onMounted(() => {
  refund.muat()
  document.addEventListener('keydown', tekanEsc)
})
onBeforeUnmount(() => document.removeEventListener('keydown', tekanEsc))

function keluar() {
  auth.logout()
  router.push({ name: 'login' })
}
</script>

<template>
  <div
    class="kapalku-admin skala-layar min-h-screen bg-background text-body-md text-on-surface antialiased"
  >
    <div
      v-if="menuTerbuka"
      class="fixed inset-0 z-40 bg-primary/60 backdrop-blur-sm lg:hidden"
      @click="menuTerbuka = false"
    ></div>

    <aside
      id="menuAdmin"
      class="fixed top-0 left-0 z-50 flex h-full w-72 flex-col justify-between overflow-y-auto bg-primary-container text-on-primary shadow-[0_1px_12px_rgba(0,20,40,0.25)] transition-[translate,visibility] duration-300 lg:visible lg:translate-x-0"
      :class="menuTerbuka ? 'visible translate-x-0' : 'invisible -translate-x-full'"
    >
      <div class="flex flex-col">
        <div class="flex h-16 shrink-0 items-center gap-space-sm bg-primary/40 px-space-lg">
          <AppLogo gelap class="h-9 w-9 shrink-0" />
          <div class="flex flex-col">
            <span class="text-headline-sm leading-none">KapalKu</span>
            <span class="mt-0.5 text-label-sm text-on-primary-container uppercase"
              >Admin Port Ops</span
            >
          </div>
        </div>

        <div class="px-space-md pt-space-sm">
          <div
            class="flex items-center gap-space-sm rounded-lg bg-surface-container-highest/10 p-space-sm"
          >
            <span class="ikon material-symbols-outlined text-secondary-fixed-dim" aria-hidden="true"
              >anchor</span
            >
            <div class="flex min-w-0 flex-1 flex-col">
              <span class="text-label-sm text-on-primary-container uppercase"
                >Base Hub Pelabuhan</span
              >
              <span class="truncate text-label-md">Sungai Duku (PKU)</span>
            </div>
          </div>
        </div>

        <nav class="flex flex-col gap-1 px-space-md py-space-md" aria-label="Menu admin">
          <span class="judul">Manajemen Pelabuhan</span>
          <router-link
            v-for="m in menu"
            :key="m.name"
            :to="{ name: m.name }"
            class="menu"
            exact-active-class="aktif"
          >
            <span class="ikon material-symbols-outlined" aria-hidden="true">{{ m.icon }}</span>
            <span class="flex-1">{{ m.label }}</span>
            <span
              v-if="m.name === 'admin-refund' && refund.menunggu.length"
              class="rounded-full bg-secondary-container px-2 py-0.5 text-label-sm text-on-secondary-container"
              >{{ refund.menunggu.length }}</span
            >
          </router-link>

          <span class="judul mt-space-sm">Armada KapalKu</span>
          <div
            v-for="[nama, jalur] in armada"
            :key="nama"
            class="flex items-center justify-between px-space-sm py-1.5 text-body-sm text-on-primary-container"
          >
            <span>{{ nama }}</span>
            <span class="text-label-sm text-tertiary-fixed">{{ jalur }}</span>
          </div>
        </nav>
      </div>

      <div class="flex flex-col gap-space-sm bg-primary/40 p-space-md">
        <router-link
          :to="{ name: 'search-schedule' }"
          class="group flex items-center gap-space-sm rounded-lg bg-surface-container-highest/10 px-space-sm py-2 text-label-md transition-colors hover:bg-surface-container-highest/20"
        >
          <span class="ikon material-symbols-outlined text-secondary-fixed" aria-hidden="true"
            >open_in_new</span
          >
          <span class="flex-1">Portal Publik KapalKu</span>
          <span
            class="ikon material-symbols-outlined text-on-primary-container transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
            >arrow_forward</span
          >
        </router-link>
        <div class="flex items-center gap-space-sm">
          <span class="orang" aria-hidden="true"
            ><span class="ikon material-symbols-outlined">person</span></span
          >
          <div class="flex min-w-0 flex-1 flex-col">
            <span class="truncate text-label-md">{{ auth.user?.name }}</span>
            <span class="truncate text-body-sm text-on-primary-container">{{
              auth.user?.email
            }}</span>
          </div>
          <button type="button" class="keluar" aria-label="Keluar" title="Keluar" @click="keluar">
            <span class="ikon material-symbols-outlined" aria-hidden="true">logout</span>
          </button>
        </div>
      </div>
    </aside>

    <div class="lg:pl-72">
      <header
        class="sticky top-0 z-30 flex h-16 items-center justify-between gap-space-md bg-surface/85 px-space-md shadow-[0_1px_8px_rgba(0,0,0,0.04)] backdrop-blur-xl sm:px-space-lg"
      >
        <div class="flex min-w-0 items-center gap-space-md">
          <div class="-ml-2 lg:hidden">
            <button
              type="button"
              class="bulat"
              aria-label="Buka menu admin"
              aria-controls="menuAdmin"
              :aria-expanded="menuTerbuka"
              @click="menuTerbuka = true"
            >
              <span class="material-symbols-outlined" aria-hidden="true">menu</span>
            </button>
          </div>
          <div
            class="flex min-w-0 items-center gap-space-sm rounded-full bg-surface-container-low px-space-md py-1.5"
          >
            <span class="ikon material-symbols-outlined text-secondary" aria-hidden="true"
              >water</span
            >
            <span class="truncate text-label-md">Pelabuhan Sungai Duku</span>
          </div>
          <span class="hidden text-body-sm text-on-surface-variant xl:block">{{
            hariLengkap(new Date())
          }}</span>
        </div>

        <div class="flex shrink-0 items-center gap-space-md">
          <router-link
            :to="{ name: 'admin-refund' }"
            class="bulat relative"
            :aria-label="`${refund.menunggu.length} refund menunggu keputusan`"
          >
            <span class="material-symbols-outlined" aria-hidden="true">notifications</span>
            <span
              v-if="refund.menunggu.length"
              class="absolute top-2 right-2 h-2 w-2 rounded-full bg-error ring-2 ring-surface"
            ></span>
          </router-link>
          <div class="hidden items-center gap-space-sm sm:flex">
            <div class="flex flex-col text-right">
              <span class="text-label-md">{{ auth.user?.name }}</span>
              <span class="text-label-sm text-on-tertiary-fixed-variant">Administrator</span>
            </div>
            <span class="orang text-on-primary" aria-hidden="true"
              ><span class="ikon material-symbols-outlined">person</span></span
            >
          </div>
        </div>
      </header>

      <main class="p-space-md sm:p-space-lg">
        <slot />
      </main>
    </div>
  </div>
</template>

<style src="../views/admin/kapalku-admin.css"></style>
<style scoped>
@reference '../assets/main.css';

.ikon {
  font-size: 20px;
}
.judul {
  @apply px-space-sm py-space-xs text-label-sm text-on-primary-container uppercase;
}
.menu {
  @apply flex items-center gap-space-sm rounded-lg px-space-sm py-2.5 text-label-lg text-on-primary-container transition duration-200 hover:bg-primary hover:text-on-primary motion-safe:hover:translate-x-1;
}
.menu.aktif {
  @apply translate-x-0 bg-secondary text-on-secondary shadow-sm;
}
.orang {
  @apply flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary;
}
.bulat {
  @apply flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-secondary;
}
.keluar {
  @apply flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-on-primary-container transition-colors hover:bg-error hover:text-on-error;
}
a:focus-visible,
button:focus-visible {
  outline: 2px solid var(--color-secondary-container);
  outline-offset: 2px;
}
</style>
