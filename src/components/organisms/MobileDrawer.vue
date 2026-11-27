<script setup>
import { onMounted, onBeforeUnmount } from 'vue'
import { RouterLink } from 'vue-router'
import { roles } from '../../data/navigation'
import AppIcon from '../atoms/AppIcon.vue'
import BrandLogo from '../molecules/BrandLogo.vue'
import { lockScroll, unlockScroll } from '../../utils/scrollLock'
const props = defineProps({ role: { type: Object, required: true }, activeId: String })
const emit = defineEmits(['close'])
function onKey(event) { if (event.key === 'Escape') emit('close') }
onMounted(() => { document.addEventListener('keydown', onKey); lockScroll() })
onBeforeUnmount(() => { document.removeEventListener('keydown', onKey); unlockScroll() })
</script>
<template>
  <div class="drawer">
    <button class="drawer__backdrop" aria-label="Tutup menu" tabindex="-1" @click="emit('close')"></button>
    <aside class="drawer__panel" role="dialog" aria-modal="true" aria-label="Menu navigasi">
      <div class="drawer__head">
        <BrandLogo /><button class="icon-btn" aria-label="Tutup menu" @click="emit('close')">
          <AppIcon name="X" :size="24" />
        </button>
      </div>
      <nav :aria-label="`Menu ${role.label}`">
        <p class="nav-title">Area {{ role.label }}</p>
        <ul class="navlist">
          <li v-for="item in role.items" :key="item.id">
            <RouterLink :to="item.to" class="navlink" :aria-current="item.id === activeId ? 'page' : undefined"
              @click="emit('close')">
              <AppIcon :name="item.icon" :size="20" /><span>{{ item.label }}</span>
            </RouterLink>
          </li>
          <li v-for="item in role.subPages" :key="item.id">
            <RouterLink :to="item.to" class="navlink" :aria-current="item.id === activeId ? 'page' : undefined"
              @click="emit('close')">
              <AppIcon :name="item.icon" :size="20" /><span>{{ item.label }}</span>
            </RouterLink>
          </li>
        </ul>
      </nav>
      <RouterLink to="/" class="navlink" @click="emit('close')">
        <AppIcon name="House" :size="20" /><span>Pusat Navigasi</span>
      </RouterLink>
    </aside>
  </div>
</template>
