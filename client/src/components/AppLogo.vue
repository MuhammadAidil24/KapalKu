<script setup>
// Logo KapalKu. Warna utama ikut warna teks (currentColor), jadi bisa dipakai
// di latar terang maupun gelap. Isi "gelap" kalau latarnya gelap.
defineProps({ gelap: Boolean })
</script>

<template>
  <svg viewBox="0 0 64 64" aria-hidden="true" :class="gelap ? 'latar-gelap' : 'latar-terang'">
    <path class="aksen" d="M29 4h6v8h-6z" />
    <path fill="currentColor" d="M19 12h26v12.5L32 20l-13 4.5z" />
    <path class="aksen" d="M32 23 10 30.5 17 47q4 3 7.5 3t7.5-3z" />
    <path fill="currentColor" d="M32 23l22 7.5L47 47q-4 3-7.5 3T32 47z" />
    <path class="ombak" d="M8 56q6-5 12 0t12 0 12 0 12 0" />
  </svg>
</template>

<style scoped>
.latar-terang {
  --aksen: var(--color-secondary);
}
.latar-gelap {
  --aksen: var(--color-secondary-container);
}
.aksen {
  fill: var(--aksen);
}
.ombak {
  fill: none;
  stroke: var(--aksen);
  stroke-width: 4.5;
  stroke-linecap: round;
}
</style>
