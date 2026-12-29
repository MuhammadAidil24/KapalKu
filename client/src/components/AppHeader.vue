<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppLogo from '@/components/AppLogo.vue'
import { menuHeader, menuPetugas } from '@/components/menuUtama'
import { botTerbuka } from '@/components/statusChatbot'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

// Petugas hanya melihat menu tugasnya (dijaga juga di router/index.js)
const petugas = computed(() => auth.isLoggedIn && auth.role === 'PETUGAS')
const menu = computed(() => (petugas.value ? menuPetugas : menuHeader))
const beranda = computed(() => ({ name: petugas.value ? 'loket' : 'search-schedule' }))

const menuTerbuka = ref(false) // menu garis tiga di HP
const akunTerbuka = ref(false) // menu nama user di laptop & monitor
const notifTerbuka = ref(false)
const kotakAkun = ref(null)
const kotakNotif = ref(null)

const halamanAuth = computed(() => ['login', 'register'].includes(route.name))
// Garis bawah menu. Hash ikut dicek karena Cari Tiket dan Mitra Armada satu halaman
const aktif = (to) =>
  route.name === to.name && (route.hash === '#armada') === (to.hash === '#armada')

const inisial = computed(() => (auth.user?.name || '?').charAt(0).toUpperCase())

// Isi menu akun tergantung role
const menuAkun = computed(() => {
  if (auth.role === 'ADMIN')
    return [{ label: 'Dashboard Admin', icon: 'dashboard', to: { name: 'admin-dashboard' } }]
  if (petugas.value) return [] // menunya sudah ada di header
  return [{ label: 'Riwayat Pesanan', icon: 'history', to: { name: 'booking-history' } }]
})

function tutupSemua() {
  menuTerbuka.value = false
  akunTerbuka.value = false
  notifTerbuka.value = false
}

// Chatbot ada di halaman Cari Tiket, jadi pindah ke sana dulu kalau perlu
async function bukaBantuan() {
  if (route.name !== 'search-schedule') await router.push({ name: 'search-schedule' })
  menuTerbuka.value = false
  botTerbuka.value = true
}

function keluar() {
  auth.logout()
  tutupSemua()
  router.push({ name: 'login' })
}

// Menu akun & notifikasi tertutup kalau klik di luar atau tekan Esc
const klikLuar = (e) => {
  if (!kotakAkun.value?.contains(e.target)) akunTerbuka.value = false
  if (!kotakNotif.value?.contains(e.target)) notifTerbuka.value = false
}
const tekanEsc = (e) => {
  if (e.key === 'Escape') tutupSemua()
}

watch(() => route.fullPath, tutupSemua)
onMounted(() => {
  document.addEventListener('click', klikLuar)
  document.addEventListener('keydown', tekanEsc)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', klikLuar)
  document.removeEventListener('keydown', tekanEsc)
})
</script>

<template>
  <header
    class="sticky top-0 z-40 bg-surface-container-lowest shadow-[0_1px_8px_rgba(15,41,66,0.06)]"
  >
    <div
      class="mx-auto flex h-16 max-w-[max(88rem,var(--container-6xl))] items-center gap-3 px-4 sm:px-6 lg:h-20"
    >
      <router-link
        :to="beranda"
        class="group flex shrink-0 items-center gap-2.5 rounded whitespace-nowrap text-primary"
        ><AppLogo class="logo h-10 w-10 shrink-0" /><span class="flex flex-col">
          <span class="text-headline-sm text-primary">KapalKu</span>
          <span class="text-label-sm uppercase text-secondary">Maritime Express</span></span
        >
      </router-link>
      <nav aria-label="Menu utama" class="mx-auto hidden items-center gap-1 xl:flex">
        <router-link
          v-for="item in menu"
          :key="item.label"
          :to="item.to"
          :aria-current="aktif(item.to) ? 'page' : undefined"
          class="whitespace-nowrap relative after:absolute after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:transition-transform after:duration-300 hover:after:scale-x-100 focus-visible:after:scale-x-100 aria-[current=page]:after:scale-x-100 rounded px-2 py-2 text-label-lg text-on-surface-variant transition-colors after:inset-x-2 after:bottom-0 after:bg-secondary hover:text-secondary aria-[current=page]:text-secondary"
        >
          {{ item.label }}
        </router-link>
      </nav>

      <div class="ml-auto flex items-center gap-2 xl:ml-0">
        <button
          v-if="!petugas"
          type="button"
          class="hidden shrink-0 items-center gap-2 rounded-full whitespace-nowrap bg-surface-container-low px-3 py-2 text-label-md text-primary transition duration-200 hover:bg-surface-container-high hover:text-secondary focus-visible:outline-2 focus-visible:outline-secondary sm:flex"
          @click="bukaBantuan"
        >
          <span
            class="h-2 w-2 rounded-full bg-on-tertiary-container motion-safe:animate-pulse"
            aria-hidden="true"
          ></span>
          Bantuan 24 Jam
        </button>
        <span
          class="hidden items-center gap-1 rounded-lg bg-surface-container-low px-2.5 py-2 text-label-md text-primary sm:flex"
          title="Mata uang Rupiah, bahasa Indonesia"
        >
          IDR <span class="text-outline-variant" aria-hidden="true">|</span>
          <span class="text-secondary">ID</span>
        </span>
        <div v-if="!petugas" ref="kotakNotif" class="relative">
          <button
            type="button"
            aria-label="Notifikasi"
            aria-controls="kotakNotifikasi"
            :aria-expanded="notifTerbuka"
            class="lonceng flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-secondary focus-visible:outline-2 focus-visible:outline-secondary"
            @click="notifTerbuka = !notifTerbuka"
          >
            <span class="material-symbols-outlined" aria-hidden="true">notifications</span>
          </button>
          <div
            v-show="notifTerbuka"
            id="kotakNotifikasi"
            class="absolute right-0 mt-2 w-64 rounded-lg bg-surface-container-lowest p-4 shadow-[0_8px_30px_rgba(15,41,66,0.18)]"
          >
            <p class="text-label-lg text-primary">Belum ada notifikasi</p>
            <p class="mt-1 text-body-md text-on-surface-variant">
              Info pesananmu bisa dilihat di Riwayat Pesanan.
            </p>
          </div>
        </div>

        <!-- Tombol akun: tidak tampil di halaman login & register -->
        <router-link
          v-if="!auth.isLoggedIn && !halamanAuth"
          :to="{ name: 'login' }"
          class="hidden items-center gap-2 rounded-lg bg-secondary px-4 py-2.5 whitespace-nowrap text-label-lg text-on-secondary transition duration-200 hover:bg-primary hover:shadow-lg hover:shadow-secondary/30 motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0 md:flex"
        >
          <span class="material-symbols-outlined" aria-hidden="true">login</span>
          Masuk / Daftar
        </router-link>

        <div v-else-if="auth.isLoggedIn" ref="kotakAkun" class="relative hidden md:block">
          <button
            type="button"
            class="group flex items-center gap-2 rounded-lg bg-surface-container-low py-1.5 pr-2 pl-1.5 text-label-lg text-primary transition duration-200 hover:bg-surface-container-high focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
            aria-controls="menuAkun"
            :aria-expanded="akunTerbuka"
            @click="akunTerbuka = !akunTerbuka"
          >
            <span
              class="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-on-primary transition-colors group-hover:bg-secondary"
              aria-hidden="true"
              >{{ inisial }}</span
            >
            <span class="max-w-24 truncate">{{ auth.user?.name?.split(' ')[0] }}</span>
            <span
              class="material-symbols-outlined transition-transform duration-200"
              :class="{ 'rotate-180': akunTerbuka }"
              aria-hidden="true"
              >expand_more</span
            >
          </button>
          <div
            v-show="akunTerbuka"
            id="menuAkun"
            class="absolute right-0 mt-2 flex w-56 flex-col rounded-lg bg-surface-container-lowest p-1.5 shadow-[0_8px_30px_rgba(15,41,66,0.18)]"
          >
            <router-link v-for="m in menuAkun" :key="m.label" :to="m.to" class="item-akun">
              <span class="material-symbols-outlined" aria-hidden="true">{{ m.icon }}</span>
              {{ m.label }}
            </router-link>
            <button type="button" class="item-akun" @click="keluar">
              <span class="material-symbols-outlined" aria-hidden="true">logout</span>
              Keluar
            </button>
          </div>
        </div>

        <button
          type="button"
          class="-mr-2 flex h-11 w-11 items-center justify-center rounded-lg text-primary transition hover:bg-surface-container-low hover:text-secondary focus-visible:outline-2 focus-visible:outline-secondary motion-safe:active:scale-95 xl:hidden"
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
    </div>

    <nav
      v-show="menuTerbuka"
      id="menuHp"
      aria-label="Menu utama"
      class="flex flex-col border-t border-surface-container-high px-2 py-2 xl:hidden"
    >
      <router-link
        v-for="item in menu"
        :key="item.label"
        :to="item.to"
        :aria-current="aktif(item.to) ? 'page' : undefined"
        class="item-hp"
      >
        {{ item.label }}
      </router-link>
      <button
        v-if="!petugas"
        type="button"
        class="item-hp text-left sm:hidden"
        @click="bukaBantuan"
      >
        Bantuan 24 Jam
      </button>
      <template v-if="auth.isLoggedIn">
        <template v-if="auth.role !== 'USER'">
          <router-link v-for="m in menuAkun" :key="m.label" :to="m.to" class="item-hp">{{
            m.label
          }}</router-link>
        </template>
        <button type="button" class="item-hp text-left" @click="keluar">
          Keluar ({{ auth.user?.name }})
        </button>
      </template>
      <router-link v-else-if="!halamanAuth" :to="{ name: 'login' }" class="item-hp md:hidden">
        Masuk / Daftar
      </router-link>
    </nav>
  </header>
</template>

<style scoped>
@reference '../assets/main.css';

.item-akun {
  @apply flex items-center gap-2.5 rounded-md px-3 py-2.5 text-left text-label-lg text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-secondary;
}
.item-hp {
  @apply rounded-lg px-3 py-3 text-body-lg font-semibold text-on-surface-variant transition-colors hover:bg-surface-container-low hover:text-secondary;
}
a:focus-visible,
.item-akun:focus-visible,
.item-hp:focus-visible {
  outline: 2px solid var(--color-secondary);
  outline-offset: 2px;
}

/* Layar 1280-1439px (laptop): dirapatkan supaya menu tetap satu baris */
@media (min-width: 1280px) and (max-width: 1439px) {
  header {
    --spacing: 0.2rem;
    --text-label-lg: 13px;
  }
}

/* Logo mengayun seperti kapal kena ombak saat disentuh kursor */
@media (prefers-reduced-motion: no-preference) {
  .group:hover .logo,
  .lonceng:hover .material-symbols-outlined {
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
</style>
