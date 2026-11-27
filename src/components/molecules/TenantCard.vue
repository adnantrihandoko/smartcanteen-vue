<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useCatalogStore } from '../../stores/catalog'
import { formatRupiah, initials } from '../../utils/format'
import StatusBadge from '../atoms/StatusBadge.vue'
import BaseButton from '../atoms/BaseButton.vue'
import AppIcon from '../atoms/AppIcon.vue'
import ProductArtwork from './ProductArtwork.vue'
const props = defineProps({ tenant: { type: Object, required: true } })
const catalog = useCatalogStore()
const tenantProducts = computed(() => catalog.productsByTenant(props.tenant.id))
</script>
<template>
  <article class="card tenant">
    <header class="tenant__head">
      <span class="tenant-logo tenant-logo--green">{{ initials(tenant.name) }}</span>
      <div><h2>{{ tenant.name }}</h2><StatusBadge :tone="tenant.isOpen ? 'success' : 'danger'">{{ tenant.isOpen ? 'Buka' : 'Tutup' }}</StatusBadge></div>
    </header>
    <p class="tenant__desc">{{ tenant.description }}</p>
    <ul class="tenant__products" :aria-label="`Sebagian produk ${tenant.name}`">
      <li v-for="product in tenantProducts.slice(0, 3)" :key="product.id">
        <span class="thumb"><ProductArtwork :product="product" /></span>
        <span class="tenant__product-name">{{ product.name }}</span>
        <span class="price">{{ formatRupiah(product.price) }}</span>
      </li>
    </ul>
    <RouterLink :to="`/pembeli/tenant/${tenant.slug}`" custom v-slot="{ navigate }">
      <BaseButton :variant="tenant.isOpen ? 'primary' : 'secondary'" block @click="navigate">Lihat {{ tenantProducts.length }} produk <AppIcon name="ArrowRight" :size="16" /></BaseButton>
    </RouterLink>
  </article>
</template>
