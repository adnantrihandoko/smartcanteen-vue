<script setup>
defineProps({
  variant: { type: String, default: 'primary' },
  size: { type: String, default: 'md' },
  block: { type: Boolean, default: false },
  type: { type: String, default: 'button' },
  disabled: { type: Boolean, default: false },
})
</script>
<template>
  <button :type="type" :disabled="disabled" :class="['btn', `btn--${variant}`, size === 'sm' && 'btn--sm', block && 'btn--block']">
    <slot />
  </button>
</template>
