<template>
  <svg class="icon" :class="{ 'icon-sm': small }" viewBox="0 0 24 24" aria-hidden="true">
    <path v-if="name === 'check'" d="m5 12 4 4L19 6" />
    <template v-else-if="name === 'x'">
      <path d="m6 6 12 12M18 6 6 18" />
    </template>
    <template v-else-if="name === 'clock'">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v5l3 2" />
    </template>
    <template v-else-if="name === 'shield'">
      <path d="M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6z" />
      <path d="m8 12 3 3 5-6" />
    </template>
    <path v-else-if="name === 'chevron'" d="m9 6 6 6-6 6" />
  </svg>
</template>

<script setup lang="ts">
  /** 原型用的是 svg symbol 雪碧图，这里内联同名 path，避免额外依赖 */
  defineProps({
    name: {
      type: String,
      required: true,
    },
    small: {
      type: Boolean,
      default: false,
    },
  });
</script>
