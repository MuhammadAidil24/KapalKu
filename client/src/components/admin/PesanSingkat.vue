<script setup>
import { onBeforeUnmount, ref } from 'vue'

// Pemberitahuan di pojok bawah. Dipanggil dari halaman lewat ref:
// pesan.value.tampilkan('Judul', 'Isi', true kalau gagal)
const pesan = ref(null)
let waktu
function tampilkan(judul, isi, gagal = false) {
  pesan.value = { judul, isi, gagal }
  clearTimeout(waktu)
  waktu = setTimeout(() => (pesan.value = null), 5000)
}
onBeforeUnmount(() => clearTimeout(waktu))
defineExpose({ tampilkan })
</script>

<template>
  <div class="fixed right-4 bottom-4 left-4 z-50 sm:left-auto" role="status">
    <Transition name="pesan">
      <div
        v-if="pesan"
        class="flex items-center gap-3 rounded-xl bg-primary px-4 py-3 text-on-primary shadow-xl"
      >
        <span
          class="material-symbols-outlined"
          :class="pesan.gagal ? 'text-error-container' : 'text-tertiary-fixed'"
          aria-hidden="true"
          >{{ pesan.gagal ? 'error' : 'check_circle' }}</span
        >
        <div>
          <p class="text-label-lg">{{ pesan.judul }}</p>
          <p class="text-body-sm text-primary-fixed-dim">{{ pesan.isi }}</p>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.pesan-enter-active,
.pesan-leave-active {
  transition:
    opacity 0.25s,
    transform 0.25s;
}
.pesan-enter-from,
.pesan-leave-to {
  opacity: 0;
  transform: translateY(12px);
}
</style>
