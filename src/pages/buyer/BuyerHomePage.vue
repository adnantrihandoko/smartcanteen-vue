<script setup>
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import { useCatalogStore } from '../../stores/catalog'
import StatusBadge from '../../components/atoms/StatusBadge.vue'
import AppIcon from '../../components/atoms/AppIcon.vue'
import ProductCard from '../../components/molecules/ProductCard.vue'
import ShortcutCard from '../../components/molecules/ShortcutCard.vue'
import EmptyState from '../../components/atoms/EmptyState.vue'
import { useOrdersStore, ORDER_STATUS_META } from '../../stores/orders'
import { useCartStore } from '../../stores/cart'
import { formatRupiah } from '../../utils/format'

const ordersStore = useOrdersStore()
const cart = useCartStore()
const qrPath = computed(() => `/meja/${cart.tableCode || 'A1'}`)
const activeOrders = computed(() => ordersStore.activeOrders)
const latestActive = computed(() => activeOrders.value[0] ?? null)
const auth = useAuthStore()
const catalog = useCatalogStore()
const methods = [
  { id: 'qr', title: 'QR Code', tagline: 'Pesan dari meja', status: 'Tersedia', tone: 'success', ready: ['Buka kode QR meja', 'Pilih nomor meja', 'Nomor meja tercatat di pesanan', 'Pantau status pesanan'] },
  { id: 'kiosk', title: 'Kiosk', tagline: 'Pesan mandiri', status: 'Tersedia', tone: 'success', ready: ['Tampilan layar penuh untuk kiosk', 'Pesan tanpa akun', 'Nomor antrean', 'Bayar di kasir'] },
  { id: 'web', title: 'Website', tagline: 'Pre-order', status: 'Tersedia', tone: 'success', ready: ['Jelajahi menu dan tenant', 'Cari, saring, dan urutkan menu', 'Keranjang per tenant', 'Checkout (QRIS atau tunai)', 'Verifikasi pembayaran', 'Pesanan diterima tenant', 'Pantau status pesanan'] },
]
const activeMethod = ref('web')
const selectedMethod = computed(() => methods.find((method) => method.id === activeMethod.value) ?? methods[0])
const popularProducts = computed(() => catalog.popularProducts)
const shortcuts = [
  { to: '/pembeli/pesanan', title: 'Pesanan Saya', description: 'Pesanan yang sedang berjalan', icon: 'ClipboardList' },
  { to: '/pembeli/riwayat', title: 'Riwayat Pesanan', description: 'Pesanan yang sudah lewat', icon: 'History' },
  { to: '/pembeli/bantuan', title: 'Bantuan', description: 'Panduan penggunaan', icon: 'CircleHelp' },
]
</script>
<template>
  <section class="hero">
    <div class="hero__text">
      <p v-if="auth.user" class="hero__greeting">Halo, {{ auth.user.displayName }}!</p>
      <h1>Pesan Makanan Lebih Mudah, Antre Lebih Sedikit!</h1>
      <p>Pilih menu favoritmu, pesan dari mana saja, dan pantau pesanan tanpa harus mengantre lama.</p>
      <div class="hero__actions"><RouterLink to="/pembeli/menu" class="btn btn--cream">Mulai Pesan Sekarang <AppIcon name="ArrowRight" :size="18" /></RouterLink><RouterLink to="/pembeli/tenant" class="btn btn--outline-light"><AppIcon name="Store" :size="18" /> Pilih tenant</RouterLink></div>
    </div>
    <div class="hero__art" aria-hidden="true"><span><div class="food-art"><span>🍛</span></div></span><span><div class="food-art"><span>🍹</span></div></span><span><div class="food-art"><span>🍜</span></div></span></div>
  </section>
  <!-- Pesanan aktif -->
<section v-if="latestActive" class="section" aria-labelledby="judul-aktif">
  <div class="section__head">
    <h2 id="judul-aktif">Pesanan aktif</h2>
    <RouterLink to="/pembeli/pesanan" class="btn btn--ghost btn--sm">
      Semua pesanan ({{ activeOrders.length }})
    </RouterLink>
  </div>
  <RouterLink :to="`/pembeli/pesanan/${latestActive.id}`" class="card shortcut">
    <span class="shortcut__icon"><AppIcon name="ReceiptText" :size="22" /></span>
    <span class="shortcut__text">
      <strong>{{ latestActive.code }} · {{ latestActive.tenantName }}</strong>
      <span>{{ latestActive.items.length }} item · {{ formatRupiah(latestActive.total) }}</span>
    </span>
    <StatusBadge :tone="ORDER_STATUS_META[latestActive.orderStatus]?.tone ?? 'neutral'">
      {{ ORDER_STATUS_META[latestActive.orderStatus]?.label ?? latestActive.orderStatus }}
    </StatusBadge>
  </RouterLink>
</section>
  <section class="section" aria-labelledby="judul-metode">
    <div class="section__head"><h2 id="judul-metode">Cara memesan</h2></div>
    <div class="methods">
      <button v-for="method in methods" :key="method.id" class="card method" type="button" :aria-pressed="method.id === activeMethod" @click="activeMethod = method.id">
        <span class="method__icon"><AppIcon :name="method.id === 'qr' ? 'QrCode' : method.id === 'kiosk' ? 'Monitor' : 'Globe'" :size="26" /></span>
        <span class="method__text"><strong>{{ method.title }}</strong><span>{{ method.tagline }}</span></span>
        <StatusBadge :tone="method.tone">{{ method.status }}</StatusBadge>
      </button>
    </div>
    <div class="card method-detail" id="detail-metode" aria-live="polite">
      <h3>{{ selectedMethod.title }}: {{ selectedMethod.tagline }}</h3>
      <div class="method-detail__lists">
        <div><h4>Tersedia sekarang</h4><ul v-if="selectedMethod.ready.length"><li v-for="item in selectedMethod.ready" :key="item"><AppIcon name="CheckCircle2" :size="16" /> {{ item }}</li></ul></div>
      </div>
      <RouterLink :to="selectedMethod.id === 'qr' ? qrPath : selectedMethod.id === 'kiosk' ? '/kiosk' : '/pembeli/menu'" class="btn btn--secondary btn--sm">
        {{ selectedMethod.id === 'qr' ? 'Buka QR meja' : selectedMethod.id === 'kiosk' ? 'Buka kiosk' : 'Buka katalog menu' }}
      </RouterLink>
    </div>
  </section>

  <section v-if="popularProducts.length" class="section" aria-labelledby="judul-populer">
    <div class="section__head"><h2 id="judul-populer">Produk populer</h2><RouterLink to="/pembeli/menu" class="btn btn--ghost btn--sm">Lihat semua menu</RouterLink></div>
    <div class="popular-grid"><ProductCard v-for="product in popularProducts" :key="product.id" :product="product" compact /></div>
  </section>
  <div v-else class="card"><EmptyState icon="Utensils" title="Belum ada menu populer" description="Produk yang tersedia akan tampil di sini." /></div>


  <div class="grid grid--3"><ShortcutCard v-for="shortcut in shortcuts" :key="shortcut.to" v-bind="shortcut" /></div>
</template>
