<script setup>
import { computed, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useOrdersStore, ORDER_STATUS_META, PAYMENT_STATUS_META } from '../../stores/orders'
import { useCartStore } from '../../stores/cart'
import { useCatalogStore } from '../../stores/catalog'
import { formatDateTime, formatRupiah } from '../../utils/format'
import PageHeader from '../../components/atoms/PageHeader.vue'
import CardSection from '../../components/atoms/CardSection.vue'
import EmptyState from '../../components/atoms/EmptyState.vue'
import StatusBadge from '../../components/atoms/StatusBadge.vue'
import AppIcon from '../../components/atoms/AppIcon.vue'
import ConfirmDialog from '../../components/molecules/ConfirmDialog.vue'

const ordersStore = useOrdersStore()
const cart = useCartStore()
const catalog = useCatalogStore()
const router = useRouter()
const filter = ref('semua') // semua | selesai | batal
const options = [
  { id: 'semua', label: 'Semua' },
  { id: 'selesai', label: 'Selesai' },
  { id: 'batal', label: 'Dibatalkan / Ditolak' },
]

const allHistory = computed(() => ordersStore.completedOrders)

const history = computed(() => {
  if (filter.value === 'selesai') return allHistory.value.filter((o) => o.orderStatus === 'completed')
  if (filter.value === 'batal') return allHistory.value.filter((o) => ['cancelled', 'rejected'].includes(o.orderStatus))
  return allHistory.value
})

const totalSpent = computed(() =>
  allHistory.value
    .filter((o) => o.orderStatus === 'completed' && o.paymentStatus === 'paid')
    .reduce((s, o) => s + o.total, 0)
)

const itemSummary = (order) => {
  const total = order.items.reduce((s, it) => s + it.quantity, 0)
  const first = order.items[0]?.productName ?? 'item'
  return order.items.length > 1 ? `${first} +${order.items.length - 1} lainnya (${total} item)` : `${first} (${total} item)`
}

const reorderDialog = ref(false)
const pendingReorder = ref(null)

function reorder(order) {
  if (!order?.items?.length) return
  if (cart.itemCount) {
    pendingReorder.value = order
    reorderDialog.value = true
    return
  }
  performReorder(order)
}

function confirmReorder() {
  const order = pendingReorder.value
  reorderDialog.value = false
  pendingReorder.value = null
  if (order) performReorder(order)
}

function cancelReorder() {
  reorderDialog.value = false
  pendingReorder.value = null
}

function performReorder(order) {
  cart.clear()
  let added = 0
  let skipped = 0

  for (const item of order.items) {
    const product = catalog.productById(item.productId)
    const tenant = product ? catalog.tenantById(product.tenantId) : null
    if (!product || product.active === false || !tenant?.isOpen || product.stock <= 0) {
      skipped++
      continue
    }
    cart.setQuantity(product.id, Math.min(item.quantity, product.stock))
    added++
  }

  if (!added) {
    cart.dismissNotice()
    cart.notice = { id: Date.now(), text: 'Menu pada pesanan ini sudah tidak tersedia.' }
    return
  }
  if (skipped) {
    cart.dismissNotice()
    cart.notice = { id: Date.now(), text: `${skipped} menu tidak tersedia dan tidak dimasukkan.` }
  }
  router.push('/pembeli/checkout')
}
</script>

<template>
  <PageHeader title="Riwayat Pesanan" description="Catatan pesanan Anda yang sudah lewat." />

  <CardSection v-if="allHistory.length" title="Ringkasan">
    <div class="grid grid-cols-2 gap-[var(--space-3)] sm:grid-cols-3">
      <div>
        <p class="text-[length:var(--text-xs)] uppercase tracking-wide text-[var(--ink-soft)]">Total pesanan</p>
        <p class="text-[length:var(--text-xl)] font-bold text-[var(--ink)]">{{ allHistory.length }}</p>
      </div>
      <div>
        <p class="text-[length:var(--text-xs)] uppercase tracking-wide text-[var(--ink-soft)]">Selesai</p>
        <p class="text-[length:var(--text-xl)] font-bold text-[var(--ink)]">
          {{ allHistory.filter((o) => o.orderStatus === 'completed').length }}
        </p>
      </div>
      <div class="col-span-2 sm:col-span-1">
        <p class="text-[length:var(--text-xs)] uppercase tracking-wide text-[var(--ink-soft)]">Total belanja lunas</p>
        <p class="text-[length:var(--text-xl)] font-bold text-[var(--ink)]">{{ formatRupiah(totalSpent) }}</p>
      </div>
    </div>
  </CardSection>

  <div class="toolbar">
    <div class="chip-row flex flex-wrap gap-[var(--space-2)]" role="group" aria-label="Filter riwayat">
      <button
        v-for="opt in options"
        :key="opt.id"
        type="button"
        :aria-pressed="filter === opt.id"
        class="rounded-[var(--radius-pill)] border px-[var(--space-3)] py-1.5 text-[length:var(--text-sm)] font-semibold transition-colors"
        :class="filter === opt.id
          ? 'border-[var(--green-800)] bg-[var(--green-800)] text-[var(--on-green)]'
          : 'border-[var(--line)] bg-[var(--white)] text-[var(--ink-soft)] hover:border-[var(--green-500)]'"
        @click="filter = opt.id"
      >
        {{ opt.label }}
      </button>
    </div>
  </div>

  <CardSection title="Pesanan terdahulu" :flush="true">
    <EmptyState
      v-if="history.length === 0"
      icon="History"
      :title="allHistory.length ? 'Tidak ada pesanan pada filter ini' : 'Riwayat masih kosong'"
      :description="allHistory.length ? 'Coba pilih filter lain.' : 'Pesanan yang sudah selesai akan tercatat di sini.'"
    />

    <ul v-else class="flex flex-col divide-y divide-[var(--line)]">
      <li v-for="o in history" :key="o.id" class="p-[var(--space-4)]">
        <div class="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div class="min-w-0">
            <p class="flex flex-wrap items-center gap-2 text-[length:var(--text-sm)] font-bold text-[var(--ink)]">
              <AppIcon name="ReceiptText" :size="16" />
              {{ o.code }}
              <span class="text-[var(--ink-soft)]">·</span>
              <span class="text-[var(--ink-soft)]">{{ o.tenantName }}</span>
            </p>
            <p class="mt-0.5 text-[length:var(--text-xs)] text-[var(--ink-soft)]">
              {{ formatDateTime(o.createdAt) }} · {{ itemSummary(o) }}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <StatusBadge :tone="ORDER_STATUS_META[o.orderStatus]?.tone ?? 'neutral'">
              {{ ORDER_STATUS_META[o.orderStatus]?.label ?? o.orderStatus }}
            </StatusBadge>
            <StatusBadge :tone="PAYMENT_STATUS_META[o.paymentStatus]?.tone ?? 'neutral'">
              {{ PAYMENT_STATUS_META[o.paymentStatus]?.label ?? o.paymentStatus }}
            </StatusBadge>
            <span class="ml-auto text-[length:var(--text-sm)] font-bold text-[var(--ink)] sm:ml-0">
              {{ formatRupiah(o.total) }}
            </span>
          </div>
        </div>
        <div class="mt-2 flex flex-wrap gap-2">
          <RouterLink :to="`/pembeli/pesanan/${o.id}`" class="btn btn--secondary btn--sm">Lihat detail</RouterLink>
          <button type="button" class="btn btn--ghost btn--sm" @click="reorder(o)">Pesan lagi</button>
        </div>
      </li>
    </ul>
  </CardSection>


  <ConfirmDialog
    :open="reorderDialog"
    title="Isi ulang keranjang"
    message="Keranjang berisi item. Semua item akan dikosongkan dan diisi ulang dengan menu pesanan ini. Lanjutkan?"
    confirm-label="Kosongkan dan isi ulang"
    @confirm="confirmReorder"
    @cancel="cancelReorder"
  />
</template>