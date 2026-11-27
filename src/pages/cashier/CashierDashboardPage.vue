<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import PageHeader from '../../components/atoms/PageHeader.vue'
import StatCard from '../../components/molecules/StatCard.vue'
import ShortcutCard from '../../components/molecules/ShortcutCard.vue'
import CardSection from '../../components/atoms/CardSection.vue'
import EmptyState from '../../components/atoms/EmptyState.vue'
import StatusBadge from '../../components/atoms/StatusBadge.vue'
import AppIcon from '../../components/atoms/AppIcon.vue'
import { formatRupiah } from '../../utils/format'
import { useOrdersStore, PAYMENT_STATUS_META } from '../../stores/orders'

const ordersStore = useOrdersStore()

const pending = computed(() => ordersStore.pendingPayments)

const verifiedToday = computed(() => {
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  return ordersStore.orders.filter((o) => {
    if (o.paymentStatus !== 'paid') return false
    if (o.orderStatus === 'rejected' || o.orderStatus === 'cancelled') return false
    return (o.verifiedAt ?? 0) >= start.getTime()
  })
})

const totalToday = computed(() =>
  verifiedToday.value.reduce((s, o) => s + o.total, 0)
)

const recentQueue = computed(() => {
  const priority = { awaiting_verification: 0, pending: 1 }
  return [...pending.value]
    .sort((a, b) => {
      const pa = priority[a.paymentStatus] ?? 2
      const pb = priority[b.paymentStatus] ?? 2
      if (pa !== pb) return pa - pb
      return a.createdAt - b.createdAt
    })
    .slice(0, 5)
})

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
    <PageHeader title="Dashboard Kasir" description="Ringkasan pembayaran dan transaksi hari ini." />

    <div class="grid grid--stats grid--stats-3 !grid-cols-1 sm:!grid-cols-3">
      <StatCard label="Menunggu verifikasi" icon="Clock3" :value="pending.length" />
      <StatCard label="Terverifikasi hari ini" icon="BadgeCheck" :value="verifiedToday.length" />
      <StatCard label="Total transaksi hari ini" icon="ReceiptText" :value="formatRupiah(totalToday)" />
    </div>

    <div class="grid grid--3 !grid-cols-1 md:!grid-cols-3">
      <ShortcutCard to="/kasir/pesanan" title="Daftar Pesanan" description="Lihat pesanan dari semua tenant" icon="ClipboardList" />
      <ShortcutCard to="/kasir/verifikasi" title="Verifikasi Pembayaran" description="Periksa pembayaran masuk" icon="BadgeCheck" />
      <ShortcutCard to="/kasir/riwayat" title="Riwayat Transaksi" description="Catatan transaksi" icon="ReceiptText" />
    </div>

    <CardSection title="Antrean pembayaran" :subtitle="`${pending.length} pesanan menunggu`" class="min-w-0">
      <EmptyState v-if="!recentQueue.length" icon="CheckCircle2" title="Antrean kosong"
        description="Semua pembayaran sudah diproses." />

      <ul v-else class="flex min-w-0 flex-col gap-[var(--space-2)]">
        <li v-for="o in recentQueue" :key="o.id">
          <RouterLink :to="`/kasir/verifikasi?id=${o.id}`"
            class="flex min-w-0 flex-col gap-1 rounded-[var(--radius-md)] border border-[var(--line)] p-[var(--space-3)] hover:border-[var(--green-500)] sm:flex-row sm:items-center sm:justify-between">
            <div class="min-w-0">
              <p class="flex flex-wrap items-center gap-2 text-[length:var(--text-sm)] font-semibold text-[var(--ink)] break-words">
                <AppIcon name="ReceiptText" :size="15" />
                <span>{{ o.code }}</span>
                <span class="text-[var(--ink-soft)]">·</span>
                <span class="text-[var(--ink-soft)]">{{ o.buyerName }}</span>
                <span class="text-[var(--ink-soft)]">·</span>
                <span class="text-[var(--ink-soft)]">{{ o.paymentMethod === 'qris' ? 'QRIS' : 'Tunai' }}</span>
              </p>
              <p class="mt-0.5 text-[length:var(--text-xs)] text-[var(--ink-soft)]">
                {{ o.tenantName }} · {{ formatRupiah(o.total) }} · {{ relTime(o.createdAt) }}
              </p>
            </div>
            <StatusBadge :tone="PAYMENT_STATUS_META[o.paymentStatus]?.tone ?? 'neutral'" class="shrink-0">
              {{ PAYMENT_STATUS_META[o.paymentStatus]?.label ?? o.paymentStatus }}
            </StatusBadge>
          </RouterLink>
        </li>
      </ul>
    </CardSection>

  </div>
</template>