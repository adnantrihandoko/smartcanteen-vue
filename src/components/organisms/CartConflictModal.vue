<script setup>
import { onBeforeUnmount, watch } from 'vue'
import { useCartStore } from '../../stores/cart'
import { useRouter } from 'vue-router'
import { useCatalogStore } from '../../stores/catalog'
import AppIcon from '../atoms/AppIcon.vue'
import BaseButton from '../atoms/BaseButton.vue'
import { lockScroll, unlockScroll } from '../../utils/scrollLock'
const props = defineProps({
  guest: { type: Boolean, default: false },
  kiosk: { type: Boolean, default: false },
})
const cart = useCartStore()
const catalog = useCatalogStore()
const router = useRouter()
function continueCheckout() {
  cart.dismissConflict()
  router.push(props.kiosk ? '/kiosk/checkout' : props.guest ? `/meja/${cart.tableCode || 'A1'}/checkout` : '/pembeli/checkout')
}

watch(
  () => cart.conflict,
  (value) => { if (value) lockScroll(); else unlockScroll() },
  { immediate: true }
)

onBeforeUnmount(unlockScroll)
</script>
<template>
  <div v-if="cart.conflict" class="overlay overlay--center">
    <button class="overlay__backdrop" aria-label="Tutup dialog" @click="cart.dismissConflict"></button>
    <section class="modal" role="alertdialog" aria-modal="true" aria-labelledby="judul-beda-tenant">
      <header class="sheet__head"><h2 id="judul-beda-tenant">Satu pesanan, satu tenant</h2><button class="icon-btn" aria-label="Tutup" @click="cart.dismissConflict"><AppIcon name="X" :size="22" /></button></header>
      <div class="modal__body">
        <p class="notice"><AppIcon name="Store" :size="18" /><span>Keranjang berisi pesanan dari <strong>{{ cart.conflict.currentTenant.name }}</strong>. <strong>{{ cart.conflict.product.name }}</strong> dijual oleh tenant lain, jadi harus dibuat sebagai pesanan terpisah.</span></p>
        <BaseButton block @click="continueCheckout">Selesaikan pesanan {{ cart.conflict.currentTenant.name }} dulu</BaseButton>
        <div class="choice"><BaseButton variant="secondary" block @click="cart.replaceWithConflict">Ganti dengan pesanan {{ catalog.tenantById(cart.conflict.product.tenantId)?.name ?? 'tenant lain' }}</BaseButton><p>{{ cart.itemCount }} item dari {{ cart.conflict.currentTenant.name }} akan dihapus dari keranjang.</p></div>
        <BaseButton variant="ghost" block @click="cart.dismissConflict">Batal</BaseButton>
      </div>
    </section>
  </div>
</template>
