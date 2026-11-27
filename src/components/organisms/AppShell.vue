<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { roles } from '../../data/navigation'
import { useCartStore } from '../../stores/cart'
import AppSidebar from './AppSidebar.vue'
import AppTopbar from './AppTopbar.vue'
import MobileNav from './MobileNav.vue'
import MobileDrawer from './MobileDrawer.vue'
import CartDrawer from './CartDrawer.vue'
import CartConflictModal from './CartConflictModal.vue'
import CartToast from './CartToast.vue'

const route = useRoute()
const cart = useCartStore()
const drawerOpen = ref(false)
const role = computed(() => roles.find((item) => item.id === route.meta.role) ?? roles[0])
const navItem = computed(() => [...role.value.items, ...role.value.subPages].find((item) => item.id === route.meta.nav) ?? role.value.items[0])
const isBuyer = computed(() => role.value.id === 'pembeli')
watch(() => route.fullPath, () => {
  drawerOpen.value = false
  window.scrollTo({ top: 0, behavior: 'instant' })
})
</script>

<template>
  <div class="shell">
    <AppSidebar :role="role" :active-id="route.meta.nav" />
    <div class="shell__column">
      <AppTopbar :role="role" :item="navItem" @open-menu="drawerOpen = true" />
      <main id="konten" class="content" tabindex="-1"><div class="stack"><slot /></div></main>
    </div>
    <MobileNav :role="role" :active-id="route.meta.nav" @more="drawerOpen = true" />
    <MobileDrawer v-if="drawerOpen" :role="role" :active-id="route.meta.nav" @close="drawerOpen = false" />
    <CartToast v-if="isBuyer" />
    <CartDrawer v-if="isBuyer && cart.isOpen" />
    <CartConflictModal v-if="isBuyer" />
  </div>
</template>
