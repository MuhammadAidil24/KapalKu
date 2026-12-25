<script setup>
// Label + input. Atribut lain (type, min, placeholder, ...) diteruskan ke <input>
defineOptions({ inheritAttrs: false })
defineProps({ label: String, id: String, satuan: String })
const nilai = defineModel({ type: [String, Number] })
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label class="text-label-md text-on-surface-variant" :for="id">{{ label }}</label>
    <div
      class="flex items-center gap-2 rounded-lg bg-surface-container-lowest px-3.5 py-2.5 ring-1 ring-outline-variant/60 transition duration-200 focus-within:ring-2 focus-within:ring-secondary hover:ring-secondary/60"
    >
      <slot>
        <input
          :id="id"
          v-model="nilai"
          v-bind="$attrs"
          class="w-full min-w-0 bg-transparent text-body-md text-on-surface outline-none placeholder:text-outline"
        />
      </slot>
      <span v-if="satuan" class="text-body-sm text-on-surface-variant">{{ satuan }}</span>
    </div>
  </div>
</template>
