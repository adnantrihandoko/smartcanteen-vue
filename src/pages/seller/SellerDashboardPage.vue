<script setup>
import { computed } from 'vue'
import PageHeader from '../../components/atoms/PageHeader.vue'
import StatCard from '../../components/molecules/StatCard.vue'
import ShortcutCard from '../../components/molecules/ShortcutCard.vue'
import CardSection from '../../components/atoms/CardSection.vue'
import EmptyState from '../../components/atoms/EmptyState.vue'
import StatusBadge from '../../components/atoms/StatusBadge.vue'
import AppIcon from '../../components/atoms/AppIcon.vue'
import { useAuthStore } from '../../stores/auth'
import { useOrdersStore, ORDER_STATUS_META } from '../../stores/orders'
import { useCatalogStore } from '../../stores/catalog'

const auth = useAuthStore()
const ordersStore = useOrdersStore()
const catalog = useCatalogStore()

const sellerEmail = computed(() => auth.user?.email ?? '')
const primaryTenant = computed(() => catalog.primaryTenantForOwner(sellerEmail.value))

const sellerOrders = computed(() =>
  ordersStore.orders.filter((o) => o.tenantEmail === sellerEmail.value)
)
const newOrders = computed(() => sellerOrders.value.filter((o) => o.orderStatus === 'new'))
const preparing = computed(() => sellerOrders.value.filter((o) => o.orderStatus === 'preparing'))

const activeMenus = computed(() =>
  catalog.productsForOwner(sellerEmail.value).filter((p) => p.active)
)

const todaySales = computed(() => {
  const start = new Date(); start.setHours(0, 0, 0, 0)
  return sellerOrders.value
    .filter((o) => {
      if (o.paymentStatus !== 'paid') return false
      if (o.orderStatus === 'rejected' || o.orderStatus === 'cancelled') return false
      return new Date(o.createdAt) >= start
    })
    .reduce((sum, o) => sum + o.total, 0)
})

const recentOrders = computed(() =>
  [...sellerOrders.value].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5)
)

const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n ?? 0)
const relTime = (ts) => {
  const m = Math.floor((Date.now() - ts) / 60000)
  if (m < 1) return 'baru saja'
  if (m < 60) return `${m} mnt lalu`
  const h = Math.floor(m / 60)
  return h < 24 ? `${h} jam lalu` : `${Math.floor(h / 24)} hari lalu`
}
</script>

<template>
  <div class="flex min-w-0 w-full flex-col gap-[var(--space-5)]">
    <PageHeader
      title="Dashboard"
      :description="primaryTenant
        ? `Ringkasan kegiatan ${primaryTenant.name} hari ini.`
        : 'Akun Anda belum terhubung ke tenant.'"
    />

    <div class="grid grid--stats grid--stats-4 !grid-cols-1 sm:!grid-cols-2 lg:!grid-cols-4">
      <StatCard label="Pesanan masuk" icon="ClipboardList" :value="newOrders.length" />
      <StatCard label="Sedang disiapkan" icon="CookingPot" :value="preparing.length" />
      <StatCard label="Menu aktif" icon="Utensils" :value="activeMenus.length" />
      <StatCard label="Penjualan hari ini" icon="CircleDollarSign" :value="fmt(todaySales)" />
    </div>

    <div class="grid grid--2 !grid-cols-1 md:!grid-cols-2">
      <ShortcutCard to="/penjual/pesanan" title="Manajemen Pesanan" description="Proses pesanan yang masuk" icon="ClipboardList" />
      <ShortcutCard to="/penjual/menu" title="Manajemen Menu" description="Atur daftar menu dan harga" icon="Utensils" />
      <ShortcutCard to="/penjual/stok" title="Manajemen Stok" description="Periksa ketersediaan" icon="Package" />
      <ShortcutCard to="/penjual/laporan" title="Laporan Penjualan" description="Lihat hasil penjualan" icon="ChartNoAxesCombined" />
    </div>

    <CardSection title="Pesanan terbaru" class="min-w-0">
      <EmptyState v-if="!recentOrders.length" icon="ClipboardList" title="Belum ada pesanan"
        description="Pesanan dari pembeli akan muncul di sini." />
      <ul v-else class="flex flex-col gap-[var(--space-2)] min-w-0">
        <li v-for="o in recentOrders" :key="o.id"
            class="flex min-w-0 flex-col gap-1 rounded-[var(--radius-md)] border border-[var(--line)] p-[var(--space-3)] sm:flex-row sm:items-center sm:justify-between">
          <div class="min-w-0">
            <p class="flex flex-wrap items-center gap-2 text-[length:var(--text-sm)] font-semibold text-[var(--ink)] break-words">
              <AppIcon name="ReceiptText" :size="15" />
              <span>{{ o.code }}</span>
              <span class="text-[var(--ink-soft)]">·</span>
              <span class="text-[var(--ink-soft)]">{{ o.buyerName }}</span>
              <span class="text-[var(--ink-soft)]">·</span>
              <span class="text-[var(--ink-soft)]">{{ o.tenantName }}</span>
            </p>
            <p class="mt-0.5 text-[length:var(--text-xs)] text-[var(--ink-soft)]">
              {{ o.items.length }} item · {{ fmt(o.total) }} · {{ relTime(o.createdAt) }}
            </p>
          </div>
          <StatusBadge :tone="ORDER_STATUS_META[o.orderStatus]?.tone ?? 'neutral'" class="shrink-0">
            {{ ORDER_STATUS_META[o.orderStatus]?.label ?? o.orderStatus }}
          </StatusBadge>
        </li>
      </ul>
    </CardSection>

  </div>
</template>