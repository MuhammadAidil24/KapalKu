<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { tujuanSetelahLogin } from '@/utils/lanjut'
import { useAuthStore } from '@/stores/auth'
import AuthLayout from '@/layouts/AuthLayout.vue'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const showPassword = ref(false)
const email = ref('')
const password = ref('')
const loading = ref(false)
const errorMsg = ref('')

async function handleLogin() {
  errorMsg.value = ''
  loading.value = true
  try {
    // simpan token & user ke Pinia + localStorage (lihat stores/auth.js)
    await authStore.login({ email: email.value, password: password.value })

    // arahkan ke halaman sesuai role
    if (authStore.role === 'ADMIN') router.push({ name: 'admin-dashboard' })
    else if (authStore.role === 'PETUGAS') router.push({ name: 'scan-checkin' })
    else router.push(tujuanSetelahLogin(route.query.lanjut))
  } catch (err) {
    // pesan dari backend, misal "Email atau password salah"
    errorMsg.value = err.response?.data?.message || 'Tidak bisa terhubung ke server'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <AuthLayout>
    <div class="flex flex-col gap-6">
      <div class="flex flex-col gap-1.5">
        <h1 class="text-headline-lg text-on-surface">Selamat Datang Kembali</h1>
        <p class="text-body-lg text-on-surface-variant">
          Masuk untuk memesan tiket dan melihat riwayat pesanan.
        </p>
      </div>

      <form class="flex flex-col gap-4" @submit.prevent="handleLogin">
        <div class="flex flex-col gap-1.5">
          <label class="text-label-lg text-on-surface" for="loginIdentifier">Email</label>
          <div class="group relative">
            <span
              class="material-symbols-outlined pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[20px] text-on-surface-variant transition-colors group-hover:text-secondary group-focus-within:text-secondary"
              aria-hidden="true"
              >alternate_email</span
            >
            <input
              id="loginIdentifier"
              v-model.trim="email"
              type="email"
              autocomplete="email"
              placeholder="nama@email.com"
              required
              class="w-full rounded-lg bg-surface-container-low py-3 pl-[calc(var(--spacing)*3.5+34px)] text-body-lg text-on-surface placeholder:text-outline ring-1 ring-transparent transition duration-200 hover:ring-secondary-container focus:bg-surface-container-lowest focus:outline-2 focus:outline-secondary pr-4"
            />
          </div>
        </div>

        <div class="flex flex-col gap-1.5">
          <label class="text-label-lg text-on-surface" for="loginPassword">Kata Sandi</label>
          <div class="group relative">
            <span
              class="material-symbols-outlined pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[20px] text-on-surface-variant transition-colors group-hover:text-secondary group-focus-within:text-secondary"
              aria-hidden="true"
              >lock</span
            >
            <input
              id="loginPassword"
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="current-password"
              required
              class="w-full rounded-lg bg-surface-container-low py-3 pl-[calc(var(--spacing)*3.5+34px)] text-body-lg text-on-surface placeholder:text-outline ring-1 ring-transparent transition duration-200 hover:ring-secondary-container focus:bg-surface-container-lowest focus:outline-2 focus:outline-secondary pr-11"
            />
            <button
              v-if="password"
              type="button"
              class="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-lg text-on-surface-variant transition hover:text-secondary motion-safe:hover:scale-110 motion-safe:active:scale-95 focus-visible:outline-2 focus-visible:outline-secondary"
              :aria-label="showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'"
              @click="showPassword = !showPassword"
            >
              <span class="material-symbols-outlined text-[20px]" aria-hidden="true">
                {{ showPassword ? 'visibility_off' : 'visibility' }}
              </span>
            </button>
          </div>
        </div>

        <p
          v-if="errorMsg"
          role="alert"
          class="rounded-lg bg-error-container px-3.5 py-2.5 text-body-md text-on-error-container"
        >
          {{ errorMsg }}
        </p>

        <button
          type="submit"
          :disabled="loading"
          class="group mt-1 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-3 py-3 text-body-lg font-semibold text-on-primary transition duration-200 enabled:hover:bg-secondary enabled:hover:shadow-lg enabled:hover:shadow-secondary/30 motion-safe:enabled:hover:-translate-y-0.5 motion-safe:enabled:active:translate-y-0 motion-safe:enabled:active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary disabled:cursor-not-allowed disabled:opacity-60"
        >
          {{ loading ? 'Memproses...' : 'Masuk ke Akun KapalKu'
          }}<span
            class="material-symbols-outlined text-[20px] transition-transform duration-200 motion-safe:group-hover:translate-x-1"
            aria-hidden="true"
            >arrow_forward</span
          >
        </button>
      </form>
    </div>
  </AuthLayout>
</template>
