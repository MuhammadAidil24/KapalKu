<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import * as authService from '@/services/authService'
import { tujuanSetelahLogin } from '@/utils/lanjut'
import { useAuthStore } from '@/stores/auth'
import AuthLayout from '@/layouts/AuthLayout.vue'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const showPassword = ref(false)
const showConfirm = ref(false)
const name = ref('')
const phone = ref('')
const email = ref('')
const password = ref('')
const passwordConfirm = ref('')
const loading = ref(false)
const errorMsg = ref('')

async function handleRegister() {
  errorMsg.value = ''

  // cek di frontend dulu, biar nggak buang-buang request
  if (password.value.length < 8) {
    errorMsg.value = 'Kata sandi minimal 8 karakter'
    return
  }
  if (password.value !== passwordConfirm.value) {
    errorMsg.value = 'Konfirmasi kata sandi tidak sama'
    return
  }

  // "0812-3456-7890" / "812 3456 7890" -> "+6281234567890"
  const digits = phone.value.replace(/\D/g, '').replace(/^(62|0)/, '')

  loading.value = true
  try {
    await authService.register({
      name: name.value,
      email: email.value,
      password: password.value,
      phone: digits ? `+62${digits}` : undefined,
    })
    // daftar berhasil -> langsung login otomatis
    await authStore.login({ email: email.value, password: password.value })
    router.push(tujuanSetelahLogin(route.query.lanjut))
  } catch (err) {
    // pesan dari backend, misal "Email sudah terdaftar"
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
        <h1 class="text-headline-lg text-on-surface">Buat Akun Penumpang Baru</h1>
        <p class="text-body-lg text-on-surface-variant">
          Isi data sekali, lalu pesan tiket kapan saja.
        </p>
      </div>

      <form class="flex flex-col gap-4" @submit.prevent="handleRegister">
        <div class="flex flex-col gap-1.5">
          <label class="text-label-lg text-on-surface" for="regFullName">Nama Lengkap</label>
          <div class="group relative">
            <span
              class="material-symbols-outlined pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[20px] text-on-surface-variant transition-colors group-hover:text-secondary group-focus-within:text-secondary"
              aria-hidden="true"
              >person</span
            >
            <input
              id="regFullName"
              v-model.trim="name"
              type="text"
              autocomplete="name"
              aria-describedby="regFullNameHint"
              required
              class="w-full rounded-lg bg-surface-container-low py-3 pl-[calc(var(--spacing)*3.5+34px)] text-body-lg text-on-surface placeholder:text-outline ring-1 ring-transparent transition duration-200 hover:ring-secondary-container focus:bg-surface-container-lowest focus:outline-2 focus:outline-secondary pr-4"
            />
          </div>
          <p id="regFullNameHint" class="text-body-sm text-on-surface-variant">
            Tulis sesuai KTP atau paspor.
          </p>
        </div>

        <div class="grid items-start gap-4 sm:grid-cols-2">
          <div class="flex flex-col gap-1.5">
            <label class="text-label-lg text-on-surface" for="regPhone">Nomor WhatsApp</label>
            <div class="group relative">
              <span
                class="material-symbols-outlined pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[20px] text-on-surface-variant transition-colors group-hover:text-secondary group-focus-within:text-secondary"
                aria-hidden="true"
                >call</span
              >
              <input
                id="regPhone"
                v-model.trim="phone"
                type="tel"
                autocomplete="tel"
                placeholder="0812-3456-7890"
                required
                class="w-full rounded-lg bg-surface-container-low py-3 pl-[calc(var(--spacing)*3.5+34px)] text-body-lg text-on-surface placeholder:text-outline ring-1 ring-transparent transition duration-200 hover:ring-secondary-container focus:bg-surface-container-lowest focus:outline-2 focus:outline-secondary pr-4"
              />
            </div>
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="text-label-lg text-on-surface" for="regEmail">Email</label>
            <div class="group relative">
              <span
                class="material-symbols-outlined pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[20px] text-on-surface-variant transition-colors group-hover:text-secondary group-focus-within:text-secondary"
                aria-hidden="true"
                >mail</span
              >
              <input
                id="regEmail"
                v-model.trim="email"
                type="email"
                autocomplete="email"
                placeholder="nama@email.com"
                required
                class="w-full rounded-lg bg-surface-container-low py-3 pl-[calc(var(--spacing)*3.5+34px)] text-body-lg text-on-surface placeholder:text-outline ring-1 ring-transparent transition duration-200 hover:ring-secondary-container focus:bg-surface-container-lowest focus:outline-2 focus:outline-secondary pr-4"
              />
            </div>
          </div>
        </div>

        <div class="grid items-start gap-4 sm:grid-cols-2">
          <div class="flex flex-col gap-1.5">
            <label class="text-label-lg text-on-surface" for="regPassword">Kata Sandi</label>
            <div class="group relative">
              <span
                class="material-symbols-outlined pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[20px] text-on-surface-variant transition-colors group-hover:text-secondary group-focus-within:text-secondary"
                aria-hidden="true"
                >lock</span
              >
              <input
                id="regPassword"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="new-password"
                aria-describedby="regPasswordHint"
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
            <p id="regPasswordHint" class="text-body-sm text-on-surface-variant">
              Minimal 8 karakter.
            </p>
          </div>
          <div class="flex flex-col gap-1.5">
            <label class="text-label-lg text-on-surface" for="regPasswordConfirm"
              >Konfirmasi Kata Sandi</label
            >
            <div class="group relative">
              <span
                class="material-symbols-outlined pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[20px] text-on-surface-variant transition-colors group-hover:text-secondary group-focus-within:text-secondary"
                aria-hidden="true"
                >lock</span
              >
              <input
                id="regPasswordConfirm"
                v-model="passwordConfirm"
                :type="showConfirm ? 'text' : 'password'"
                autocomplete="new-password"
                required
                class="w-full rounded-lg bg-surface-container-low py-3 pl-[calc(var(--spacing)*3.5+34px)] text-body-lg text-on-surface placeholder:text-outline ring-1 ring-transparent transition duration-200 hover:ring-secondary-container focus:bg-surface-container-lowest focus:outline-2 focus:outline-secondary pr-11"
              />
              <button
                v-if="passwordConfirm"
                type="button"
                class="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-lg text-on-surface-variant transition hover:text-secondary motion-safe:hover:scale-110 motion-safe:active:scale-95 focus-visible:outline-2 focus-visible:outline-secondary"
                :aria-label="
                  showConfirm
                    ? 'Sembunyikan konfirmasi kata sandi'
                    : 'Tampilkan konfirmasi kata sandi'
                "
                @click="showConfirm = !showConfirm"
              >
                <span class="material-symbols-outlined text-[20px]" aria-hidden="true">
                  {{ showConfirm ? 'visibility_off' : 'visibility' }}
                </span>
              </button>
            </div>
          </div>
        </div>

        <label
          class="flex cursor-pointer items-start gap-2.5 text-body-md text-on-surface-variant transition-colors hover:text-on-surface"
        >
          <input
            type="checkbox"
            required
            class="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-secondary"
          />
          Saya menyetujui syarat &amp; ketentuan serta kebijakan privasi KapalKu.
        </label>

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
          {{ loading ? 'Memproses...' : 'Buat Akun Sekarang'
          }}<span
            class="material-symbols-outlined text-[20px] transition-transform duration-200 motion-safe:group-hover:scale-115"
            aria-hidden="true"
            >how_to_reg</span
          >
        </button>
      </form>
    </div>
  </AuthLayout>
</template>
