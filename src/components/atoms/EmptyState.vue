<script setup>
import AppIcon from './AppIcon.vue'
defineProps({ icon: { type: String, default: 'ShoppingBag' }, title: String, description: String })
</script>
<template>
  <div class="empty">
    <span class="empty__icon"><AppIcon :name="icon" :size="26" /></span>
    <h3>{{ title }}</h3>
    <p>{{ description }}</p>
    <slot />
  </div>
</template>
