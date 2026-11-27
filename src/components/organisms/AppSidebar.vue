<script setup>
import { RouterLink } from 'vue-router'
import { roles } from '../../data/navigation'
import AppIcon from '../atoms/AppIcon.vue'
import BrandLogo from '../molecules/BrandLogo.vue'
defineProps({ role: { type: Object, required: true }, activeId: String })
</script>
<template>
  <aside class="sidebar">
    <BrandLogo />
    <nav :aria-label="`Menu ${role.label}`">
      <p class="nav-title">Area {{ role.label }}</p>
      <ul class="navlist">
        <li v-for="item in role.items" :key="item.id">
          <RouterLink :to="item.to" class="navlink" :aria-current="item.id === activeId ? 'page' : undefined" :aria-label="item.label" :title="item.label">
            <AppIcon :name="item.icon" :size="20" /><span class="navlink__full">{{ item.label }}</span><span class="navlink__short">{{ item.shortLabel }}</span>
          </RouterLink>
        </li>
      </ul>
    </nav>
    <div class="sidebar__footer"><RouterLink to="/" class="navlink"><AppIcon name="House" :size="20" /><span class="navlink__full">Pusat Navigasi</span><span class="navlink__short">Pusat</span></RouterLink></div>
  </aside>
</template>
