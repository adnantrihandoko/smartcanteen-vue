<script setup>
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import { useCartStore } from '../../stores/cart'
import { initials } from '../../utils/format'
import AppIcon from '../atoms/AppIcon.vue'
import BrandLogo from '../molecules/BrandLogo.vue'
import NotificationOptIn from '../molecules/NotificationOptIn.vue'
import NotificationToast from './NotificationToast.vue'

import { onMounted, onUnmounted } from 'vue'
const accountEl = ref(null)

function onClickOutside(e) {
  if (accountOpen.value && accountEl.value && !accountEl.value.contains(e.target)) {
    accountOpen.value = false
  }
}
onMounted(() => document.addEventListener('click', onClickOutside))
onUnmounted(() => document.removeEventListener('click', onClickOutside))

const props = defineProps({
  role: { type: Object, required: true },
  item: { type: Object, required: true },
})
const emit = defineEmits(['open-menu'])

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const cart = useCartStore()

const accountOpen = ref(false)
const isBuyer = computed(() => props.role.id === 'pembeli')

function logout() {
  auth.signOut()
  accountOpen.value = false
  router.replace({ name: 'login' })
}

watch(() => route.fullPath, () => { accountOpen.value = false })
</script>

<template>
  <header :class="['topbar', isBuyer && 'topbar--buyer']">
    <div class="topbar__inner">

      <div class="topbar__mobile">
        <BrandLogo />
      </div>

      <div class="topbar__context">
        <p v-if="isBuyer" class="topbar__brandtext">
          <strong>SmartCanteen</strong><span>Kantin Digital Kampus</span>
        </p>
        <p class="crumbs">
          <span>{{ role.label }}</span>
          <AppIcon name="ChevronRight" :size="16" />
          <strong>{{ item.label }}</strong>
        </p>
      </div>

      <div class="topbar__actions">

        <NotificationOptIn />

        <!-- Cart (hanya pembeli) -->
        <button
          v-if="isBuyer"
          class="icon-btn cart-btn"
          type="button"
          aria-haspopup="dialog"
          :aria-label="`Keranjang, ${cart.itemCount} item`"
          @click="cart.open"
        >
          <AppIcon name="ShoppingCart" :size="22" />
          <span v-if="cart.itemCount" class="cart-btn__count">
            {{ cart.itemCount > 99 ? '99+' : cart.itemCount }}
          </span>
        </button>

        <!-- Akun: tampil untuk SEMUA role -->
        <div class="account" ref="accountEl">
          <button
            v-if="auth.isSignedIn"
            class="account__trigger"
            type="button"
            :aria-expanded="accountOpen"
            aria-haspopup="menu"
            @click="accountOpen = !accountOpen"
          >
            <span class="avatar">{{ initials(auth.user.displayName) }}</span>
            <span class="account__name">{{ auth.user.displayName }}</span>
            <AppIcon name="ChevronDown" :size="15" />
          </button>


          <div v-if="auth.isSignedIn && accountOpen" class="card account__menu" role="menu">
            <div class="account__who">
              <strong>{{ auth.user.displayName }}</strong>
              <span>{{ auth.user.email ?? 'Akun SmartCanteen' }}</span>
            </div>

            <button type="button" role="menuitem" @click="logout">
              <AppIcon name="LogOut" :size="17" />
              Keluar
            </button>
          </div>
        </div>

        <!-- Menu mobile -->
        <button
          class="icon-btn topbar__mobile"
          type="button"
          aria-label="Buka menu"
          @click="emit('open-menu')"
        >
          <AppIcon name="Menu" :size="24" />
        </button>

      </div>
    </div>
    <NotificationToast />
  </header>
</template>