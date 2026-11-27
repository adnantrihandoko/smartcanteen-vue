<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useCartStore } from '../../stores/cart'
import { useCatalogStore } from '../../stores/catalog'
import { formatRupiah } from '../../utils/format'
import AppIcon from '../atoms/AppIcon.vue'
import BaseButton from '../atoms/BaseButton.vue'
import StatusBadge from '../atoms/StatusBadge.vue'
import ProductArtwork from './ProductArtwork.vue'

const props = defineProps({
  product: { type: Object, required: true },
  compact: Boolean,
  hideTenant: Boolean,
  guest: Boolean,
})
const cart = useCartStore()
const catalog = useCatalogStore()
const tenant = computed(() => catalog.tenantById(props.product.tenantId))
const tenantPath = computed(() => props.guest
  ? `/meja/${cart.tableCode || 'A1'}/tenant/${tenant.value?.slug ?? ''}`
  : `/pembeli/tenant/${tenant.value?.slug ?? ''}`)
const isAvailable = computed(() => Boolean(tenant.value?.isOpen && props.product.stock > 0))
const isPopular = computed(() => catalog.popularProducts.some((item) => item.id === props.product.id))
const qty = computed(() => cart.quantityOf(props.product.id))
const categoryLabel = computed(() => ({ makanan_berat: 'Makanan berat', makanan_ringan: 'Makanan ringan', jajanan: 'Jajanan', minuman: 'Minuman' }[props.product.category] ?? props.product.category))
const stockTone = computed(() => props.product.stock <= 0 ? 'danger' : props.product.stock <= 5 ? 'warning' : 'success')
const stockLabel = computed(() => props.product.stock <= 0 ? 'Habis' : props.product.stock <= 5 ? 'Stok menipis' : 'Tersedia')
function add() { cart.add(props.product) }
</script>
<template>
  <article class="card product" :class="compact && 'product--compact'" :data-unavailable="!isAvailable">
    <div class="product__media">
      <ProductArtwork :product="product" />
      <span v-if="isPopular" class="product__flag"><AppIcon name="Flame" :size="13" /> Populer</span>
    </div>
    <div class="product__body">
      <div class="product__meta"><StatusBadge v-if="!compact">{{ categoryLabel }}</StatusBadge><StatusBadge :tone="stockTone">{{ stockLabel }}</StatusBadge></div>
      <h3>{{ product.name }}</h3>
      <RouterLink v-if="!hideTenant && tenant" :to="tenantPath" class="product__tenant"><AppIcon name="Store" :size="14" /><span>{{ tenant.name }}</span></RouterLink>
      <p v-if="!compact" class="product__desc">{{ product.description }}</p>
      <div class="product__foot">
        <strong class="price">{{ formatRupiah(product.price) }}</strong>
        <div class="add-to-cart">
          <span v-if="qty" class="badge badge--success">{{ qty }} di keranjang</span>
          <BaseButton size="sm" :disabled="!isAvailable || qty >= product.stock" @click="add">
            <AppIcon v-if="isAvailable" name="Plus" :size="15" />
            {{ !tenant?.isOpen ? 'Tenant tutup' : product.stock <= 0 ? 'Stok habis' : 'Tambah' }}
          </BaseButton>
        </div>
      </div>
    </div>
  </article>
</template>
