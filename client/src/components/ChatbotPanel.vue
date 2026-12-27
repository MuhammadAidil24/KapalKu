<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { botMengetik, botTerbuka, percakapan } from '@/components/statusChatbot'
import { tanyaChatbot } from '@/services/chatbotService'
import { angka, hariSingkat, jam, rupiah } from '@/utils/format'

const MAKS_PESAN = 300 // sama dengan batas di server

const pertanyaanCepat = [
  ['calendar_month', 'Jadwal ke Selatpanjang besok'],
  ['sell', 'Tiket paling murah'],
  ['currency_exchange', 'Aturan refund'],
  ['package_2', 'Tarif kirim barang'],
]
const tautan = {
  RIWAYAT: { label: 'Buka Riwayat Pesanan', to: { name: 'booking-history' } },
  JADWAL: { label: 'Lihat semua jadwal', to: { name: 'schedule-result' } },
}

const isi = ref('')
const kotakPesan = ref(null)
const kolom = ref(null)

const bisaDipesan = (j) => j.status !== 'CANCELLED' && j.availableSeats > 0
const keterangan = (j) => {
  if (j.status === 'CANCELLED') return 'Batal berangkat'
  if (j.availableSeats === 0) return 'Penuh'
  return `Sisa ${angka(j.availableSeats)} ${/jelatik/i.test(j.ship) ? 'kamar' : 'kursi'}`
}

async function kirim(teks) {
  const pesan = teks.trim()
  if (!pesan || botMengetik.value) return
  const riwayat = percakapan.value
    .filter((p) => !p.gagal)
    .slice(-6)
    .map(({ dari, teks }) => ({ dari, teks }))
  const punyaku = percakapan.value // kalau chat dibersihkan, jawaban lama tidak ikut masuk
  punyaku.push({ dari: 'USER', teks: pesan })
  isi.value = ''
  botMengetik.value = true
  try {
    const { data } = await tanyaChatbot(pesan, riwayat)
    const { jawaban, jadwal, halaman } = data.data
    punyaku.push({ dari: 'BOT', teks: jawaban, jadwal, halaman })
  } catch (e) {
    punyaku.at(-1).gagal = true // tidak ikut dikirim sebagai riwayat
    punyaku.push({
      dari: 'BOT',
      gagal: true,
      teks: e.response?.data?.message || 'Server tidak bisa dihubungi. Coba lagi sebentar, ya.',
    })
  } finally {
    botMengetik.value = false
  }
}

// Selalu perlihatkan pesan terbaru
async function gulirKeBawah() {
  await nextTick()
  const kotak = kotakPesan.value
  kotak?.scrollTo({ top: kotak.scrollHeight, behavior: 'smooth' })
}
watch([() => percakapan.value.length, botMengetik], gulirKeBawah)
watch(botTerbuka, async (terbuka) => {
  if (!terbuka) return
  await gulirKeBawah()
  // Di HP keyboard tidak langsung dimunculkan supaya chat tidak tertutup
  if (matchMedia('(min-width: 640px)').matches) kolom.value?.focus()
})

const tekanEsc = (e) => {
  if (e.key === 'Escape') botTerbuka.value = false
}
onMounted(() => document.addEventListener('keydown', tekanEsc))
onBeforeUnmount(() => {
  document.removeEventListener('keydown', tekanEsc)
  botTerbuka.value = false
})
</script>

<template>
  <div>
    <Transition name="panel">
      <section
        v-if="botTerbuka"
        id="kapalku-bot-panel"
        class="fixed right-4 bottom-20 z-50 flex h-[min(36rem,calc(100dvh-10.5rem))] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-surface-container bg-surface-container-lowest shadow-[0_16px_40px_rgba(15,41,66,0.18)] sm:right-6 sm:bottom-24"
        aria-label="Chat KapalKu Bot"
      >
        <header class="flex items-center justify-between bg-primary p-4 text-on-primary">
          <div class="flex items-center gap-3">
            <span
              class="relative flex h-10 w-10 items-center justify-center rounded-xl bg-secondary"
              aria-hidden="true"
            >
              <span class="material-symbols-outlined text-[22px]">smart_toy</span>
              <span
                class="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-primary bg-tertiary-fixed-dim"
              ></span>
            </span>
            <div>
              <h2 class="text-headline-sm leading-tight">KapalKu Bot</h2>
              <p class="text-body-sm text-surface-variant">Tanya jadwal, harga, dan refund</p>
            </div>
          </div>
          <div class="flex items-center gap-1">
            <button
              v-if="percakapan.length"
              type="button"
              class="tombol-kepala"
              aria-label="Mulai chat baru"
              title="Mulai chat baru"
              :disabled="botMengetik"
              @click="percakapan = []"
            >
              <span class="material-symbols-outlined text-[20px]">restart_alt</span>
            </button>
            <button
              type="button"
              class="tombol-kepala"
              aria-label="Tutup chat"
              title="Tutup chat"
              @click="botTerbuka = false"
            >
              <span class="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
        </header>

        <div
          ref="kotakPesan"
          class="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain bg-surface p-4"
          role="log"
          aria-live="polite"
        >
          <div class="flex items-start gap-2.5">
            <span class="wajah" aria-hidden="true">
              <span class="material-symbols-outlined text-[16px]">directions_boat</span>
            </span>
            <p class="gelembung-bot">
              Halo! 👋 Aku bisa bantu cek jadwal, harga, sisa kursi, kirim barang, pembayaran, dan
              refund.
            </p>
          </div>

          <div v-if="!percakapan.length" class="flex flex-wrap gap-1.5 pl-9">
            <button
              v-for="[ikon, teks] in pertanyaanCepat"
              :key="teks"
              type="button"
              class="flex items-center gap-1.5 rounded-full bg-surface-container px-3 py-1.5 text-left text-label-md text-primary transition-all duration-200 hover:-translate-y-0.5 hover:bg-secondary hover:text-on-secondary hover:shadow-sm active:translate-y-0"
              @click="kirim(teks)"
            >
              <span class="material-symbols-outlined text-[16px]" aria-hidden="true">{{
                ikon
              }}</span>
              {{ teks }}
            </button>
          </div>

          <template v-for="(p, i) in percakapan" :key="i">
            <p
              v-if="p.dari === 'USER'"
              class="muncul max-w-[85%] self-end rounded-2xl rounded-tr-sm bg-primary px-3.5 py-2.5 text-body-md wrap-anywhere text-on-primary"
            >
              {{ p.teks }}
            </p>
            <div v-else class="muncul flex items-start gap-2.5">
              <span class="wajah" aria-hidden="true">
                <span class="material-symbols-outlined text-[16px]">directions_boat</span>
              </span>
              <div class="flex min-w-0 flex-1 flex-col items-start gap-2">
                <p class="gelembung-bot" :class="{ 'bg-error-container!': p.gagal }">
                  {{ p.teks }}
                </p>

                <article
                  v-for="j in p.jadwal"
                  :key="j.id"
                  class="w-full rounded-xl border border-surface-container-high bg-surface-container-lowest p-3 transition-all duration-200 hover:border-secondary hover:shadow-md"
                >
                  <div class="flex items-baseline justify-between gap-2">
                    <h3 class="text-label-lg text-primary">{{ j.ship }}</h3>
                    <span class="text-label-lg whitespace-nowrap text-secondary">{{
                      rupiah(j.price)
                    }}</span>
                  </div>
                  <p class="mt-1 text-body-sm text-on-surface">
                    {{ j.origin }} ke {{ j.destination }}
                  </p>
                  <p class="text-body-sm text-on-surface-variant">
                    {{ hariSingkat(j.departureAt) }}, {{ jam(j.departureAt) }} WIB<template
                      v-if="j.status === 'DELAYED'"
                    >
                      (ditunda)</template
                    >
                  </p>
                  <div class="mt-2 flex items-center justify-between gap-2">
                    <span
                      class="text-label-md"
                      :class="bisaDipesan(j) ? 'text-on-tertiary-fixed-variant' : 'text-error'"
                      >{{ keterangan(j) }}</span
                    >
                    <router-link
                      v-if="bisaDipesan(j)"
                      :to="{
                        name: 'booking-passenger',
                        query: { scheduleId: j.id, jumlah: 1 },
                      }"
                      class="rounded-lg bg-secondary px-3 py-1.5 text-label-md text-on-secondary transition-all duration-200 hover:bg-primary hover:shadow-sm active:scale-95"
                      :aria-label="`Pesan ${j.ship} jam ${jam(j.departureAt)}`"
                      >Pesan</router-link
                    >
                  </div>
                </article>

                <router-link
                  v-if="tautan[p.halaman]"
                  :to="tautan[p.halaman].to"
                  class="group flex items-center gap-1 text-label-md text-secondary hover:underline"
                >
                  {{ tautan[p.halaman].label }}
                  <span
                    class="material-symbols-outlined text-[16px] transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                    >arrow_forward</span
                  >
                </router-link>
              </div>
            </div>
          </template>

          <div v-if="botMengetik" class="muncul flex items-start gap-2.5">
            <span class="wajah" aria-hidden="true">
              <span class="material-symbols-outlined text-[16px]">directions_boat</span>
            </span>
            <p class="gelembung-bot flex items-center gap-1 py-4!">
              <span class="sr-only">KapalKu Bot sedang mengetik</span>
              <span v-for="n in 3" :key="n" class="titik-ketik" aria-hidden="true"></span>
            </p>
          </div>
        </div>

        <form
          class="border-t border-surface-container bg-surface-container-lowest p-3"
          @submit.prevent="kirim(isi)"
        >
          <div class="flex items-center gap-2">
            <!-- 16px di HP supaya iPhone tidak memperbesar layar saat mengetik -->
            <input
              ref="kolom"
              v-model="isi"
              type="text"
              class="min-w-0 flex-1 rounded-xl bg-surface-container-low px-3.5 py-2 text-[16px] text-on-surface transition-all outline-none hover:bg-surface-container focus:bg-surface-container-lowest focus:ring-2 focus:ring-secondary sm:text-body-md"
              placeholder="Tulis pertanyaanmu..."
              aria-label="Tulis pertanyaan"
              autocomplete="off"
              :maxlength="MAKS_PESAN"
            />
            <button
              type="submit"
              class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F97316] text-white shadow-sm transition-all duration-200 hover:bg-[#EA580C] hover:shadow-md active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Kirim pertanyaan"
              :disabled="!isi.trim() || botMengetik"
            >
              <span class="material-symbols-outlined text-[18px]" aria-hidden="true">send</span>
            </button>
          </div>
          <p class="mt-2 text-center text-body-sm text-on-surface-variant">
            Jawaban bot bisa keliru. Jangan tulis data pribadi di sini.
          </p>
        </form>
      </section>
    </Transition>

    <button
      type="button"
      class="fixed right-4 bottom-4 z-50 flex items-center gap-2.5 rounded-full bg-primary-container px-4 py-3 text-on-primary shadow-[0_12px_28px_-4px_rgba(15,41,66,0.24)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary active:translate-y-0 sm:right-6 sm:bottom-6"
      :aria-expanded="botTerbuka"
      aria-controls="kapalku-bot-panel"
      @click="botTerbuka = !botTerbuka"
    >
      <span class="material-symbols-outlined text-[20px]" aria-hidden="true">support_agent</span>
      <span class="text-label-lg max-sm:sr-only">Tanya KapalKu Bot</span>
    </button>
  </div>
</template>

<style scoped>
@reference '../assets/main.css';

.tombol-kepala {
  @apply flex h-9 w-9 items-center justify-center rounded-lg text-surface-variant transition-colors duration-200 hover:bg-surface-container-lowest/15 hover:text-on-primary disabled:opacity-40;
}
.wajah {
  @apply flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary-container text-on-secondary-container;
}
.gelembung-bot {
  @apply rounded-2xl rounded-tl-sm bg-surface-container-lowest px-3.5 py-2.5 text-body-md wrap-anywhere whitespace-pre-line text-on-surface shadow-sm;
}

.panel-enter-active,
.panel-leave-active {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}
.panel-enter-from,
.panel-leave-to {
  opacity: 0;
  transform: translateY(16px);
}
.muncul {
  animation: muncul 0.25s ease;
}
@keyframes muncul {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
}
.titik-ketik {
  @apply h-1.5 w-1.5 rounded-full bg-secondary;
  animation: ketik 1s infinite ease-in-out;
}
.titik-ketik:nth-child(3) {
  animation-delay: 0.15s;
}
.titik-ketik:nth-child(4) {
  animation-delay: 0.3s;
}
@keyframes ketik {
  50% {
    opacity: 0.3;
    transform: translateY(-3px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .muncul,
  .titik-ketik {
    animation: none;
  }
}
</style>
