<script setup>
import AppLogo from '@/components/AppLogo.vue'
import { menuUtama as menu } from '@/components/menuUtama'
</script>

<template>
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
</template>

<style scoped>
a:focus-visible {
  outline: 2px solid var(--color-primary-fixed);
  outline-offset: 2px;
}
</style>
