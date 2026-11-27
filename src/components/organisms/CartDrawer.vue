<script setup>
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../../stores/cart'
import { formatRupiah } from '../../utils/format'
import AppIcon from '../atoms/AppIcon.vue'
import BaseButton from '../atoms/BaseButton.vue'
import EmptyState from '../atoms/EmptyState.vue'
import CartLineItem from '../molecules/CartLineItem.vue'
import { lockScroll, unlockScroll } from '../../utils/scrollLock'
const props = defineProps({
  guest: { type: Boolean, default: false },
  kiosk: { type: Boolean, default: false },
})
const cart = useCartStore()
const router = useRouter()
const confirmClear = ref(false)

const guestTable = computed(() => cart.tableCode || 'A1')
const menuPath = computed(() => props.kiosk ? '/kiosk/menu' : props.guest ? `/meja/${guestTable.value}` : '/pembeli/menu')
const checkoutPath = computed(() => props.kiosk ? '/kiosk/checkout' : props.guest ? `/meja/${guestTable.value}/checkout` : '/pembeli/checkout')
function tenantPath(slug) { return props.kiosk ? '/kiosk/menu' : props.guest ? `/meja/${guestTable.value}/tenant/${slug}` : `/pembeli/tenant/${slug}` }
function close() { cart.close(); confirmClear.value = false }
function go(to) { close(); router.push(to) }
function onKey(event) { if (event.key === 'Escape') close() }
onMounted(() => { document.addEventListener('keydown', onKey); lockScroll() })
onBeforeUnmount(() => { document.removeEventListener('keydown', onKey); unlockScroll() })
</script>
<template>
  <div class="overlay overlay--side">
    <button class="overlay__backdrop" aria-label="Tutup keranjang" @click="close"></button>
    <aside class="sheet" role="dialog" aria-modal="true" aria-labelledby="judul-keranjang">
      <header class="sheet__head"><div><h2 id="judul-keranjang">Keranjang</h2><p>{{ cart.itemCount }} item</p></div><button class="icon-btn" aria-label="Tutup keranjang" @click="close"><AppIcon name="X" :size="22" /></button></header>
      <div v-if="cart.entries.length === 0" class="sheet__body">
        <EmptyState icon="ShoppingCart" title="Keranjang masih kosong" description="Tambahkan menu untuk mulai menyusun pesanan."><BaseButton @click="go(menuPath)">Lihat menu</BaseButton></EmptyState>
      </div>
      <template v-else>
        <div class="sheet__body">
          <div v-if="cart.tenant" class="cart-tenant"><AppIcon name="Store" :size="20" /><div><strong>Pesanan dari {{ cart.tenant.name }}</strong><p>Satu transaksi hanya untuk satu tenant.</p><button class="link-btn" @click="go(tenantPath(cart.tenant.slug))">Tambah menu dari tenant ini</button></div></div>
          <ul class="cart-list" aria-label="Rincian pesanan"><CartLineItem v-for="entry in cart.entries" :key="entry.productId" :entry="entry" /></ul>
        </div>
        <footer class="sheet__foot">
          <dl class="totals"><div><dt>Subtotal ({{ cart.validCount }} item)</dt><dd class="price">{{ formatRupiah(cart.total) }}</dd></div><div class="totals__grand"><dt>Total pembayaran</dt><dd class="price">{{ formatRupiah(cart.total) }}</dd></div></dl>
          <p v-if="!cart.canCheckout" class="field__error" role="alert">Perbaiki item bertanda sebelum checkout.</p>
          <BaseButton block :disabled="!cart.canCheckout" @click="go(checkoutPath)">Lanjut ke checkout</BaseButton>
          <div v-if="confirmClear" class="row row--end" role="group" aria-label="Konfirmasi kosongkan keranjang"><span>Hapus semua item?</span><BaseButton size="sm" variant="secondary" @click="confirmClear = false">Batal</BaseButton><BaseButton size="sm" @click="cart.clear(); confirmClear = false">Ya, kosongkan</BaseButton></div>
          <div v-else class="sheet__links"><BaseButton size="sm" variant="ghost" @click="go(menuPath)">Lanjut belanja</BaseButton><BaseButton size="sm" variant="ghost" @click="confirmClear = true">Kosongkan keranjang</BaseButton></div>
        </footer>
      </template>
    </aside>
  </div>
</template>
