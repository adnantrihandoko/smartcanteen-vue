<script setup>
import { RouterLink } from 'vue-router'
import AppIcon from '../atoms/AppIcon.vue'
defineProps({ to: String, title: String, description: String, icon: { type: String, default: 'ArrowRight' } })
</script>
<template>
  <RouterLink :to="to" class="card shortcut">
    <span class="shortcut__icon"><AppIcon :name="icon" :size="22" /></span>
    <span class="shortcut__text"><strong>{{ title }}</strong><span>{{ description }}</span></span>
    <AppIcon name="ChevronRight" :size="18" />
  </RouterLink>
</template>
