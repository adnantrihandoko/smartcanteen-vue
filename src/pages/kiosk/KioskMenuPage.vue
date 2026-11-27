<script setup>
import { computed, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../../stores/cart'
import { useCatalogStore } from '../../stores/catalog'
import { categoryOptions } from '../../data/catalog'
import { formatRupiah } from '../../utils/format'
import AppIcon from '../../components/atoms/AppIcon.vue'
import ProductCard from '../../components/molecules/ProductCard.vue'

const cart = useCartStore()
const catalog = useCatalogStore()
const router = useRouter()

const filters = reactive({ query: '', category: 'semua', tenantId: 'semua', sort: 'populer' })
const result = computed(() => catalog.searchProducts(filters))

function goCheckout() {
  if (cart.canCheckout) router.push('/kiosk/checkout')
}
</script>

<template>
  <div class="flex min-w-0 flex-col gap-[var(--space-5)] pb-32">
    <div class="flex flex-wrap items-end justify-between gap-[var(--space-3)]">
      <div>
        <h1 class="text-[length:var(--text-3xl)] font-extrabold">Menu Kantin</h1>
        <p class="mt-1 text-[length:var(--text-sm)] text-[var(--ink-soft)]">Pilih makanan dan minuman, lalu bayar di kasir.</p>
      </div>
      <div class="field w-full sm:max-w-xs">
        <label class="field__label" for="kiosk-search">Cari menu</label>
        <div class="input-wrap">
          <AppIcon name="Search" :size="18" />
          <input id="kiosk-search" v-model="filters.query" class="input" type="search" placeholder="Nama menu" />
        </div>
      </div>
    </div>

    <div class="field">
      <span class="field__label">Kategori</span>
      <div class="chips">
        <button
          v-for="item in categoryOptions"
          :key="item.value"
          type="button"
          class="chip min-h-[48px] px-[var(--space-5)] text-[length:var(--text-md)]"
          :aria-pressed="filters.category === item.value"
          @click="filters.category = item.value"
        >
          {{ item.label }}
        </button>
      </div>
    </div>

    <p class="text-[length:var(--text-sm)] font-semibold text-[var(--ink-soft)]">{{ result.length }} menu tersedia</p>

    <div v-if="result.length" class="grid grid-cols-1 gap-[var(--space-4)] sm:!grid-cols-2 lg:!grid-cols-3 xl:!grid-cols-4">
      <ProductCard
        v-for="product in result"
        :key="product.id"
        :product="product"
        hide-tenant
      />
    </div>
    <div v-else class="card"><p class="p-[var(--space-5)] text-center text-[var(--ink-soft)]">Menu tidak ditemukan.</p></div>

    <div class="fixed bottom-0 left-0 right-0 z-30 border-t border-[var(--line)] bg-[var(--white)] px-[var(--gutter-left)] py-[var(--space-3)] shadow-[0_-8px_24px_-16px_#091c1466]">
      <div class="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-[var(--space-4)]">
        <div>
          <p class="text-[length:var(--text-xs)] text-[var(--ink-soft)]">{{ cart.itemCount }} item di keranjang</p>
          <strong class="text-[length:var(--text-xl)]">{{ formatRupiah(cart.total) }}</strong>
        </div>
        <button
          type="button"
          class="btn btn--primary min-h-[56px] px-[var(--space-6)] text-[length:var(--text-lg)]"
          :disabled="!cart.canCheckout"
          @click="goCheckout"
        >
          Lanjut bayar <AppIcon name="ArrowRight" :size="20" />
        </button>
      </div>
    </div>
  </div>
</template>
