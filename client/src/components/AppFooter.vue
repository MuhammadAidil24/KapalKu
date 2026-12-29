<script setup>
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppLogo from '@/components/AppLogo.vue'
import { lintasan, muatLintasan } from '@/components/lintasan'
import { menuUtama as menu } from '@/components/menuUtama'
import { botTerbuka } from '@/components/statusChatbot'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

// Untuk petugas dan halaman kerja (loket & scan) cukup satu baris, tanpa menu penumpang
const ringkas = computed(
  () => Boolean(route.meta.roles) || (auth.isLoggedIn && auth.role === 'PETUGAS'),
)

const pembayaran = [
  ['qr_code_2', 'QRIS'],
  ['account_balance', 'Virtual Account'],
  ['credit_card', 'Kartu Debit/Kredit'],
  ['payments', 'Tunai di Loket'],
]

// Chatbot ada di halaman Cari Tiket, jadi pindah ke sana dulu kalau perlu
async function bukaBot() {
  if (route.name !== 'search-schedule') await router.push({ name: 'search-schedule' })
  botTerbuka.value = true
}

onMounted(() => {
  if (!ringkas.value) muatLintasan()
})
</script>

<template>
  <footer class="kaki border-t-4 border-secondary bg-primary text-on-primary">
    <div class="mx-auto max-w-6xl px-4 sm:px-6">
      <div
        v-if="!ringkas"
        class="kolom-kaki grid grid-cols-2 gap-x-6 gap-y-8 pt-10 pb-8 sm:gap-x-8 md:grid-cols-4 lg:pt-12 lg:pb-10"
      >
        <div class="flex flex-col gap-3 max-lg:col-span-full">
          <router-link
            :to="{ name: 'search-schedule' }"
            class="flex w-fit items-center gap-2.5 rounded text-headline-sm transition-opacity duration-200 hover:opacity-80"
          >
            <AppLogo gelap class="h-9 w-9 shrink-0" />KapalKu
          </router-link>
          <p class="max-w-xs text-body-md text-primary-fixed-dim">
            Reservasi tiket kapal untuk penumpang dan barang antar pulau.
          </p>
        </div>

        <nav aria-label="Menu footer" class="flex flex-col items-start gap-2.5">
          <h2 class="judul-kaki">Menu</h2>
          <router-link v-for="m in menu" :key="m.label" :to="m.to" class="tautan">{{
            m.label
          }}</router-link>
        </nav>

        <nav
          v-if="lintasan.length"
          aria-label="Lintasan kapal"
          class="flex flex-col items-start gap-2.5"
        >
          <h2 class="judul-kaki">Lintasan</h2>
          <router-link v-for="l in lintasan" :key="l.id" :to="l.to" class="tautan"
            >{{ l.asal }} ke {{ l.tujuan }}</router-link
          >
        </nav>

        <div class="flex flex-col items-start gap-2.5">
          <h2 class="judul-kaki">Bantuan</h2>
          <button type="button" class="tautan" @click="bukaBot">Tanya KapalKu Bot</button>
          <router-link :to="{ name: 'booking-history' }" class="tautan"
            >Pembatalan &amp; refund</router-link
          >
        </div>

        <div class="flex flex-col items-start gap-2.5">
          <h2 class="judul-kaki">Pembayaran</h2>
          <ul class="flex flex-col gap-2.5 text-body-md text-primary-fixed-dim">
            <li v-for="[ikon, nama] in pembayaran" :key="nama" class="flex items-center gap-2">
              <span
                class="material-symbols-outlined text-[18px]! text-secondary-container"
                aria-hidden="true"
                >{{ ikon }}</span
              >
              {{ nama }}
            </li>
          </ul>
        </div>
      </div>

      <p
        class="py-5 text-body-sm text-primary-fixed-dim max-sm:pr-16"
        :class="{ 'border-t border-primary-container': !ringkas }"
      >
        © 2026 KapalKu.
      </p>
    </div>
  </footer>
</template>

<style scoped>
@reference '../assets/main.css';

/* Lebarnya sama dengan header di semua halaman */
.kaki {
  --container-6xl: 88rem;
}
.judul-kaki {
  @apply mb-1 text-label-lg text-on-primary;
}
.tautan {
  @apply relative cursor-pointer text-left text-body-md text-primary-fixed-dim transition-colors duration-200 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-secondary-container after:transition-transform after:duration-300 hover:text-on-primary hover:after:scale-x-100;
}
a:focus-visible,
button:focus-visible {
  outline: 2px solid var(--color-primary-fixed);
  outline-offset: 4px;
}
@media (min-width: 1024px) {
  .kolom-kaki {
    grid-template-columns: 1.7fr 1fr 1.5fr 1.1fr 1.1fr;
  }
}
@media (min-width: 2200px) and (min-height: 1100px) {
  .kaki {
    --container-6xl: 104rem;
  }
}
</style>
