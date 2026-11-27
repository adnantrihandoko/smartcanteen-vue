<script setup>
import { RouterLink } from 'vue-router'
import AppIcon from '../atoms/AppIcon.vue'
</script>
<template>
  <RouterLink to="/" class="brand" aria-label="SmartCanteen, kembali ke pusat navigasi">
    <span class="brand__mark"><AppIcon name="Utensils" :size="22" /></span>
    <span class="brand__text"><span class="brand__name">SmartCanteen</span><span class="brand__tagline">Kantin Digital Kampus</span></span>
  </RouterLink>
</template>
