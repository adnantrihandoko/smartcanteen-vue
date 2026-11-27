<script setup>
import { computed, ref } from 'vue'
import PageHeader from '../../components/atoms/PageHeader.vue'
import StatCard from '../../components/molecules/StatCard.vue'
import ChipGroup from '../../components/atoms/ChipGroup.vue'
import CardSection from '../../components/atoms/CardSection.vue'
import EmptyState from '../../components/atoms/EmptyState.vue'
import AppIcon from '../../components/atoms/AppIcon.vue'
import { useAuthStore } from '../../stores/auth'
import { useOrdersStore } from '../../stores/orders'

const auth = useAuthStore()
const orders = useOrdersStore()

const period = ref('Hari ini')
const PERIODS = ['Hari ini', '7 hari', '30 hari']

const sellerOrders = computed(() =>
  orders.orders.filter((o) => o.tenantEmail === auth.user?.email)
)

const filteredOrders = computed(() => {
  const days = period.value === 'Hari ini' ? 1 : period.value === '7 hari' ? 7 : 30
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  start.setDate(start.getDate() - (days - 1))
  const startMs = start.getTime()

  return sellerOrders.value.filter((o) => {
    if (o.orderStatus === 'rejected' || o.orderStatus === 'cancelled') return false
    return o.createdAt >= startMs
  })
})

const paidOrders = computed(() =>
  filteredOrders.value.filter((o) => o.paymentStatus === 'paid')
)
const totalSales = computed(() => paidOrders.value.reduce((s, o) => s + o.total, 0))
const orderCount = computed(() => paidOrders.value.length)
const avgPerOrder = computed(() => orderCount.value ? totalSales.value / orderCount.value : 0)

const topProducts = computed(() => {
  const map = new Map()
  for (const o of paidOrders.value) {
    for (const it of o.items) {
      const cur = map.get(it.productName) ?? { name: it.productName, qty: 0, revenue: 0 }
      cur.qty += it.quantity
      cur.revenue += it.quantity * it.unitPrice
      map.set(it.productName, cur)
    }
  }
  return [...map.values()].sort((a, b) => b.qty - a.qty).slice(0, 5)
})

const dailySeries = computed(() => {
  const days = period.value === 'Hari ini' ? 1 : period.value === '7 hari' ? 7 : 30
  const buckets = Array.from({ length: days }, (_, i) => {
    const d = new Date()
    d.setHours(0, 0, 0, 0)
    d.setDate(d.getDate() - (days - 1 - i))
    return { date: d, total: 0, count: 0 }
  })
  for (const o of paidOrders.value) {
    const key = new Date(o.createdAt)
    key.setHours(0, 0, 0, 0)
    const b = buckets.find((x) => x.date.getTime() === key.getTime())
    if (b) {
      b.total += o.total
      b.count += 1
    }
  }
  return buckets
})

const hoveredBucket = ref(null)

const maxDaily = computed(() => Math.max(1, ...dailySeries.value.map((b) => b.total)))
const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n ?? 0)
const fmtShort = (n) => n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}jt` : n >= 1_000 ? `${Math.round(n / 1_000)}rb` : String(n)
</script>

<template>
  <div class="flex min-w-0 w-full flex-col gap-[var(--space-5)]">
    <PageHeader title="Laporan Penjualan" description="Hasil penjualan tenant per periode." />

    <div class="field min-w-0">
      <span class="field__label">Periode laporan</span>
      <ChipGroup v-model="period" :options="PERIODS" label="Periode laporan" />
    </div>

    <div class="grid grid--stats grid--stats-3 !grid-cols-1 sm:!grid-cols-3">
      <StatCard label="Total penjualan" icon="CircleDollarSign" :value="fmt(totalSales)" />
      <StatCard label="Jumlah pesanan" icon="ReceiptText" :value="orderCount" />
      <StatCard label="Rata-rata per pesanan" icon="ChartNoAxesCombined" :value="fmt(avgPerOrder)" />
    </div>

    <CardSection title="Grafik penjualan" class="min-w-0" :subtitle="`${paidOrders.length} transaksi terverifikasi`">
      <p v-if="!paidOrders.length" class="notice">
        <AppIcon name="Info" :size="18" />
        <span>Belum ada transaksi terverifikasi pada periode ini. Grafik akan terisi setelah pembayaran diverifikasi kasir.</span>
      </p>
      <div class="flex h-40 min-w-0 items-end gap-1">
        <div v-for="(b, i) in dailySeries" :key="i"
             class="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1"
             tabindex="0"
             @mouseenter="hoveredBucket = i" @mouseleave="hoveredBucket = null"
             @focus="hoveredBucket = i" @blur="hoveredBucket = null">
          <div class="relative w-full rounded-t-[var(--radius-sm)] bg-[var(--green-700)]"
               :style="{ height: `${Math.max(6, Math.round((b.total / maxDaily) * 120))}px` }">
            <div v-if="hoveredBucket === i"
                 class="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 whitespace-nowrap rounded-[var(--radius-md)] bg-[var(--green-900)] px-2 py-1 text-[10px] font-semibold text-[var(--on-green)] shadow-[var(--shadow-card)]">
              {{ b.count }} transaksi · {{ fmt(b.total) }}
            </div>
          </div>
          <span class="text-[10px] text-[var(--ink-soft)]">{{ b.date.getDate() }}</span>
        </div>
      </div>
    </CardSection>

    <CardSection title="Menu terlaris" class="min-w-0">
      <EmptyState v-if="topProducts.length === 0" icon="Utensils" title="Belum ada data"
        description="Menu terlaris muncul setelah transaksi tercatat." />
      <ul v-else class="flex flex-col gap-[var(--space-2)] min-w-0">
        <li v-for="(p, i) in topProducts" :key="p.name"
            class="flex min-w-0 items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--line)] px-[var(--space-3)] py-2">
          <div class="flex min-w-0 items-center gap-[var(--space-2)]">
            <span class="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--green-100)] text-[length:var(--text-xs)] font-bold text-[var(--green-800)]">{{ i + 1 }}</span>
            <span class="min-w-0 truncate text-[length:var(--text-sm)] text-[var(--ink)]">{{ p.name }}</span>
          </div>
          <span class="shrink-0 whitespace-nowrap text-[length:var(--text-xs)] text-[var(--ink-soft)]">
            {{ p.qty }}× · {{ fmtShort(p.revenue) }}
          </span>
        </li>
      </ul>
    </CardSection>

  </div>
</template>