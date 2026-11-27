<script setup>
import { computed, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useCartStore } from '../stores/cart'
import { useGuestStore } from '../stores/guest'
import { useOrdersStore } from '../stores/orders'
import AppIcon from '../components/atoms/AppIcon.vue'
import CartToast from '../components/organisms/CartToast.vue'
import CartDrawer from '../components/organisms/CartDrawer.vue'
import CartConflictModal from '../components/organisms/CartConflictModal.vue'
import NotificationOptIn from '../components/molecules/NotificationOptIn.vue'
import NotificationToast from '../components/organisms/NotificationToast.vue'

const props = defineProps({ guest: { type: Boolean, default: true } })

const route = useRoute()
const cart = useCartStore()
const guest = useGuestStore()
const ordersStore = useOrdersStore()

const tableCode = computed(() => {
  if (String(route.path).startsWith('/lacak')) return String(guest.tableCode ?? '').toUpperCase()
  return String(route.params.code ?? guest.tableCode ?? '').toUpperCase()
})
const trackedOrder = computed(() => {
  if (!String(route.path).startsWith('/lacak')) return null
  return ordersStore.findGuestOrder(route.params.code ?? '', String(route.query.t ?? ''))
})

const menuPath = computed(() => {
  if (trackedOrder.value?.isKiosk || guest.mode === 'kiosk') return '/kiosk/menu'
  return tableCode.value ? `/meja/${tableCode.value}` : '/meja/A1'
})
const trackPath = computed(() => guest.lastOrderCode
  ? `/lacak/${guest.lastOrderCode}?t=${guest.guestToken}`
  : tableCode.value ? `/lacak?meja=${tableCode.value}` : '/lacak')

watch(
  () => route.params.code,
  (code) => {
    if (!code || String(route.path).startsWith('/lacak')) return
    const next = String(code).toUpperCase()
    if (cart.tableCode && cart.tableCode !== next && cart.itemCount) cart.clear()
    cart.setTable(next)
    guest.startTable(next)
  },
  { immediate: true }
)

const isMenu = computed(() => ['guest-menu', 'guest-tenants', 'guest-checkout'].includes(String(route.name)))
</script>

<template>
  <div class="guest-shell">
    <header class="topbar topbar--guest">
      <div class="topbar__inner">
        <component
          :is="guest.locked ? 'span' : RouterLink"
          v-bind="guest.locked ? {} : { to: menuPath }"
          class="brand"
          aria-label="SmartCanteen, menu meja"
        >
          <span class="brand__mark"><AppIcon name="Utensils" :size="22" /></span>
          <span class="brand__text"><span class="brand__name">SmartCanteen</span><span class="brand__tagline">Pesan dari meja</span></span>
        </component>

        <div class="guest-shell__actions">
          <NotificationOptIn />
          <span v-if="tableCode" class="badge badge--success">Meja {{ tableCode }}</span>
          <RouterLink v-if="!guest.locked" :to="trackPath" class="btn btn--ghost btn--sm">
            <AppIcon name="ClipboardList" :size="16" /> Lacak
          </RouterLink>
          <button
            v-if="!guest.locked"
            type="button"
            class="icon-btn cart-btn"
            :aria-label="`Keranjang, ${cart.itemCount} item`"
            @click="cart.open"
          >
            <AppIcon name="ShoppingCart" :size="22" />
            <span v-if="cart.itemCount" class="cart-btn__count">{{ cart.itemCount > 99 ? '99+' : cart.itemCount }}</span>
          </button>
        </div>
      </div>
    </header>

    <main class="content"><div class="stack"><slot /></div></main>

    <nav class="bottomnav" aria-label="Navigasi meja">
      <ul>
        <li v-if="!guest.locked">
          <RouterLink :to="menuPath" :data-active="isMenu">
            <span class="bottomnav__icon"><AppIcon name="Utensils" :size="20" /></span>Menu
          </RouterLink>
        </li>
        <li>
          <RouterLink :to="trackPath" :data-active="route.name === 'guest-track'">
            <span class="bottomnav__icon"><AppIcon name="ClipboardList" :size="20" /></span>Lacak
          </RouterLink>
        </li>
      </ul>
    </nav>

    <template v-if="!guest.locked">
      <CartToast />
      <CartDrawer v-if="cart.isOpen" :guest="props.guest" />
      <CartConflictModal :guest="props.guest" />
    </template>
    <NotificationToast />
  </div>
</template>

<style scoped>
.guest-shell { min-height: 100dvh; width: 100%; max-width: 100%; }
.guest-shell__actions { display: flex; align-items: center; gap: var(--space-2); margin-left: auto; }
@media (max-width: 479px) {
  .guest-shell__actions .badge { display: none; }
  .guest-shell__actions .btn span { display: none; }
}
</style>
