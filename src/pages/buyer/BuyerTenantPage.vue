<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useCatalogStore } from '../../stores/catalog'
import PageHeader from '../../components/atoms/PageHeader.vue'
import StatusBadge from '../../components/atoms/StatusBadge.vue'
import ProductCard from '../../components/molecules/ProductCard.vue'
import TenantCard from '../../components/molecules/TenantCard.vue'
import EmptyState from '../../components/atoms/EmptyState.vue'
import AppIcon from '../../components/atoms/AppIcon.vue'
const route = useRoute()
const catalog = useCatalogStore()
const tenant = computed(() => route.params.slug ? catalog.tenantBySlug(route.params.slug) : null)
const tenantProducts = computed(() => tenant.value ? catalog.productsByTenant(tenant.value.id) : [])
</script>
<template>
  <template v-if="tenant">
    <RouterLink to="/pembeli/tenant" class="btn btn--secondary btn--sm"><AppIcon name="ArrowLeft" :size="16" /> Semua tenant</RouterLink>
    <section class="card tenant-hero">
      <span class="tenant-logo tenant-logo--green"><AppIcon name="Store" :size="28" /></span>
      <div><h1>{{ tenant.name }}</h1><p>{{ tenant.description }}</p><div class="row"><StatusBadge :tone="tenant.isOpen ? 'success' : 'danger'">{{ tenant.isOpen ? 'Buka' : 'Tutup' }}</StatusBadge><span>{{ tenantProducts.length }} produk</span></div></div>
    </section>
    <section class="section"><div class="section__head"><h2>Menu dari {{ tenant.name }}</h2></div>
      <div v-if="tenantProducts.length" class="product-grid"><ProductCard v-for="product in tenantProducts" :key="product.id" :product="product" hide-tenant /></div>
      <div v-else class="card"><EmptyState icon="Utensils" title="Belum ada menu" description="Menu tenant ini belum tersedia." /></div>
    </section>
  </template>
  <template v-else>
    <PageHeader title="Pilih Tenant" description="Temukan kedai di kantin kampus." />
    <div class="tenant-grid"><TenantCard v-for="item in catalog.tenants" :key="item.id" :tenant="item" /></div>
  </template>
</template>
