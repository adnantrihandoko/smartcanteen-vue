<script setup>
import { computed, reactive } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import AppIcon from '../../components/atoms/AppIcon.vue'
import { useCartStore } from '../../stores/cart'
import { useCatalogStore } from '../../stores/catalog'
import PageHeader from '../../components/atoms/PageHeader.vue'
import CardSection from '../../components/atoms/CardSection.vue'
import EmptyState from '../../components/atoms/EmptyState.vue'
import ProductFilters from '../../components/molecules/ProductFilters.vue'
import ProductCard from '../../components/molecules/ProductCard.vue'

const catalog = useCatalogStore()
const cart = useCartStore()
const route = useRoute()
const isGuest = computed(() => Boolean(route.meta.guest))
const filters = reactive({ query: '', category: 'semua', tenantId: 'semua', sort: 'populer' })
const result = computed(() => catalog.searchProducts(filters))
const hasFilter = computed(() => filters.query.trim() !== '' || filters.category !== 'semua' || filters.tenantId !== 'semua')
const hasAnyFilter = computed(() => hasFilter.value || filters.sort !== 'populer')
const catalogEmpty = computed(() => catalog.products.length === 0)

function reset() { Object.assign(filters, { query: '', category: 'semua', tenantId: 'semua', sort: 'populer' }) }
</script>

<template>
  <PageHeader title="Menu Kantin" description="Semua makanan dan minuman dari tenant kantin." />
  <p v-if="cart.tableCode" class="notice">
    <AppIcon name="QrCode" :size="18" />
    <span>Anda memesan dari <strong>Meja {{ cart.tableCode }}</strong>. Nomor meja akan tercatat di pesanan.</span>
    <RouterLink v-if="!isGuest" to="/pembeli/meja" class="link-btn">Ubah meja</RouterLink>
  </p>
  <ProductFilters
    :tenants="catalog.tenants"
    :query="filters.query"
    :tenant-id="filters.tenantId"
    :sort="filters.sort"
    :category="filters.category"
    @update:query="filters.query = $event"
    @update:tenant-id="filters.tenantId = $event"
    @update:sort="filters.sort = $event"
    @update:category="filters.category = $event"
  />
  <section class="section" aria-labelledby="judul-hasil">
    <div class="section__head">
      <div>
        <h2 id="judul-hasil">{{ hasFilter ? 'Hasil pencarian' : 'Semua menu' }}</h2>
        <p class="section__count" role="status">{{ result.length }} menu</p>
      </div>
      <button v-if="hasAnyFilter" class="btn btn--ghost btn--sm" type="button" @click="reset">Reset filter</button>
    </div>
    <div v-if="result.length" class="product-grid">
      <ProductCard v-for="product in result" :key="product.id" :product="product" :guest="isGuest" />
    </div>
    <div v-else class="card">
      <EmptyState
        icon="Search"
        :title="catalogEmpty ? 'Belum ada menu' : 'Menu tidak ditemukan'"
        :description="catalogEmpty
          ? 'Katalog masih kosong. Tunggu tenant menambahkan menu.'
          : 'Coba kata kunci lain atau longgarkan filter.'"
      >
        <button v-if="!catalogEmpty" class="btn btn--secondary btn--sm" @click="reset">Reset filter</button>
      </EmptyState>
    </div>
  </section>
</template>