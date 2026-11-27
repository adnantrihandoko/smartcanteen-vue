<script setup>
import AppIcon from '../atoms/AppIcon.vue'
defineProps({ label: String, value: { type: [String, Number], default: '—' }, hint: String, icon: { type: String, default: 'Activity' } })
</script>
<template>
  <article class="card stat">
    <div class="stat__top"><span class="stat__label">{{ label }}</span><span class="stat__icon"><AppIcon :name="icon" :size="20" /></span></div>
    <strong class="stat__value">{{ value }}</strong>
    <span v-if="hint" class="stat__hint">{{ hint }}</span>
  </article>
</template>
