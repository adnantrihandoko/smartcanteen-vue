<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import AppIcon from '../atoms/AppIcon.vue'
import StatusBadge from '../atoms/StatusBadge.vue'
import { formatDateTime, formatRupiah } from '../../utils/format'
import { ORDER_STATUS_META, PAYMENT_STATUS_META } from '../../stores/orders'

const props = defineProps({
  order: { type: Object, required: true },
})

const orderMeta = computed(() =>
  ORDER_STATUS_META[props.order.orderStatus] ?? { label: props.order.orderStatus, tone: 'neutral' }
)
const paymentMeta = computed(() =>
  PAYMENT_STATUS_META[props.order.paymentStatus] ?? { label: props.order.paymentStatus, tone: 'neutral' }
)

const itemSummary = computed(() => {
  const total = props.order.items.reduce((s, it) => s + it.quantity, 0)
  const first = props.order.items[0]?.productName ?? 'item'
  return props.order.items.length > 1
    ? `${first} +${props.order.items.length - 1} lainnya (${total} item)`
    : `${first} (${total} item)`
})
</script>

<template>
  <RouterLink
    :to="`/pembeli/pesanan/${order.id}`"
    class="card flex flex-col gap-[var(--space-3)] p-[var(--space-4)] transition-colors hover:border-[var(--green-500)]"
  >
    <div class="flex flex-wrap items-start justify-between gap-2">
      <div class="min-w-0">
        <p class="flex flex-wrap items-center gap-2 text-[length:var(--text-sm)] font-bold text-[var(--ink)]">
          <AppIcon name="ReceiptText" :size="16" />
          {{ order.code }}
          <span class="text-[var(--ink-soft)]">·</span>
          <span class="text-[var(--ink-soft)]">{{ order.tenantName }}</span>
        </p>
        <p class="text-[length:var(--text-xs)] text-[var(--ink-soft)]">
          {{ formatDateTime(order.createdAt) }} · {{ itemSummary }}<template v-if="order.tableCode"> · Meja {{ order.tableCode }}</template>
        </p>
      </div>
      <StatusBadge :tone="orderMeta.tone">{{ orderMeta.label }}</StatusBadge>
    </div>
    <div class="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-[var(--space-3)]">
      <div class="flex flex-wrap items-center gap-2">
        <StatusBadge :tone="paymentMeta.tone">{{ paymentMeta.label }}</StatusBadge>
        <span class="text-[length:var(--text-xs)] text-[var(--ink-soft)]">
          {{ order.paymentMethod === 'qris' ? 'QRIS' : 'Tunai' }}
        </span>
      </div>
      <span class="text-[length:var(--text-sm)] font-bold text-[var(--ink)]">
        {{ formatRupiah(order.total) }}
      </span>
    </div>
  </RouterLink>
</template>