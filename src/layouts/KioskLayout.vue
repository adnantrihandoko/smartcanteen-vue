<script setup>
import { onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useCartStore } from '../stores/cart'
import { useGuestStore } from '../stores/guest'
import AppIcon from '../components/atoms/AppIcon.vue'
import CartToast from '../components/organisms/CartToast.vue'
import CartDrawer from '../components/organisms/CartDrawer.vue'
import CartConflictModal from '../components/organisms/CartConflictModal.vue'
import NotificationOptIn from '../components/molecules/NotificationOptIn.vue'
import NotificationToast from '../components/organisms/NotificationToast.vue'

const cart = useCartStore()
const guest = useGuestStore()

onMounted(() => {
  cart.clearTable()
  guest.startKiosk()
})
</script>

<template>
  <div class="kiosk-shell">
    <header class="sticky top-0 z-30 bg-[var(--green-900)] text-[var(--on-green)]">
      <div class="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-[var(--space-3)] px-[var(--gutter-left)] py-[var(--space-3)]">
        <RouterLink to="/kiosk" class="brand" aria-label="SmartCanteen kiosk">
          <span class="brand__mark"><AppIcon name="Utensils" :size="24" /></span>
          <span class="brand__text"><span class="brand__name">SmartCanteen</span><span class="brand__tagline">Kiosk pesan mandiri</span></span>
        </RouterLink>

        <div class="flex items-center gap-[var(--space-3)]">
          <NotificationOptIn />
          <span class="hidden rounded-[var(--radius-pill)] border border-white/20 px-[var(--space-3)] py-1 text-[length:var(--text-xs)] font-extrabold tracking-widest sm:inline">KIOSK</span>
          <button
            type="button"
            class="icon-btn cart-btn"
            :aria-label="`Keranjang, ${cart.itemCount} item`"
            @click="cart.open"
          >
            <AppIcon name="ShoppingCart" :size="26" />
            <span v-if="cart.itemCount" class="cart-btn__count">{{ cart.itemCount > 99 ? '99+' : cart.itemCount }}</span>
          </button>
        </div>
      </div>
    </header>

    <main class="kiosk-main"><div class="stack"><slot /></div></main>

    <CartToast />
    <CartDrawer v-if="cart.isOpen" kiosk />
    <CartConflictModal kiosk />
    <NotificationToast />
  </div>
</template>

<style scoped>
.kiosk-shell { min-height: 100dvh; width: 100%; max-width: 100%; display: flex; flex-direction: column; background: var(--cream); }
.kiosk-main { flex: 1; width: 100%; max-width: 1200px; margin: 0 auto; padding: var(--space-5) var(--gutter-left); }
</style>
