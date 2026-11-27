<script setup>
import { computed, ref } from 'vue'
import PageHeader from '../../components/atoms/PageHeader.vue'
import CardSection from '../../components/atoms/CardSection.vue'
import EmptyState from '../../components/atoms/EmptyState.vue'
import StatusBadge from '../../components/atoms/StatusBadge.vue'
import ChipGroup from '../../components/atoms/ChipGroup.vue'
import BaseButton from '../../components/atoms/BaseButton.vue'
import ModalDialog from '../../components/molecules/ModalDialog.vue'
import CashierOrderDetail from '../../components/molecules/CashierOrderDetail.vue'
import { formatDateTime, formatRupiah } from '../../utils/format'
import { useOrdersStore, PAYMENT_STATUS_META } from '../../stores/orders'

const ordersStore = useOrdersStore()
const period = ref('Hari ini')
const PERIODS = ['Hari ini', '7 hari', '30 hari']

const selectedId = ref(null)
const selected = computed(() =>
  selectedId.value ? ordersStore.findOrder(selectedId.value) : null
)

const history = computed(() => {
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  const days = period.value === 'Hari ini' ? 0 : period.value === '7 hari' ? 6 : 29
  start.setDate(start.getDate() - days)
  const startMs = start.getTime()

  return [...ordersStore.orders]
    .filter((o) => {
      if (!['paid', 'failed'].includes(o.paymentStatus)) return false
      if (o.orderStatus === 'rejected' || o.orderStatus === 'cancelled') return false
      return (o.verifiedAt ?? 0) >= startMs
    })
    .sort((a, b) => (b.verifiedAt ?? 0) - (a.verifiedAt ?? 0))
})

const totalAmount = computed(() =>
  history.value
    .filter((o) => o.paymentStatus === 'paid')
    .reduce((s, o) => s + o.total, 0)
)
const totalCount = computed(() => history.value.filter((o) => o.paymentStatus === 'paid').length)
const totalFailed = computed(() => history.value.filter((o) => o.paymentStatus === 'failed').length)
</script>

<template>
  <div class="flex min-w-0 w-full flex-col gap-[var(--space-5)]">
    <PageHeader title="Riwayat Transaksi" description="Catatan pembayaran yang sudah diproses." />

    <div class="field min-w-0">
      <span class="field__label">Periode transaksi</span>
      <ChipGroup v-model="period" :options="PERIODS" label="Periode transaksi" />
    </div>

    <div v-if="history.length" class="grid grid--stats grid--stats-3 !grid-cols-1 sm:!grid-cols-3">
      <div class="card stat">
        <p class="stat__label">Transaksi lunas</p>
        <p class="stat__value">{{ totalCount }}</p>
      </div>
      <div class="card stat">
        <p class="stat__label">Gagal / ditolak</p>
        <p class="stat__value">{{ totalFailed }}</p>
      </div>
      <div class="card stat">
        <p class="stat__label">Total lunas</p>
        <p class="stat__value">{{ formatRupiah(totalAmount) }}</p>
      </div>
    </div>

    <CardSection title="Transaksi" :flush="true" :subtitle="`${history.length} transaksi`" class="min-w-0">
      <EmptyState v-if="!history.length" icon="ReceiptText" title="Belum ada transaksi"
        description="Pembayaran yang diverifikasi akan tercatat di sini." />

      <div v-else class="w-full min-w-0 overflow-x-auto">
        <table class="w-full min-w-[880px] text-left text-[length:var(--text-sm)]">
          <thead class="bg-[var(--green-50)] text-[length:var(--text-xs)] uppercase tracking-wide text-[var(--ink-soft)]">
            <tr>
              <th class="px-[var(--space-3)] py-[var(--space-3)]">Waktu</th>
              <th class="px-[var(--space-3)] py-[var(--space-3)]">No. transaksi</th>
              <th class="px-[var(--space-3)] py-[var(--space-3)]">Tenant</th>
              <th class="px-[var(--space-3)] py-[var(--space-3)]">Pembeli</th>
              <th class="px-[var(--space-3)] py-[var(--space-3)]">Metode</th>
              <th class="px-[var(--space-3)] py-[var(--space-3)] text-right">Total</th>
              <th class="px-[var(--space-3)] py-[var(--space-3)]">Petugas</th>
              <th class="px-[var(--space-3)] py-[var(--space-3)]">Status</th>
              <th class="px-[var(--space-3)] py-[var(--space-3)] text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="o in history" :key="o.id" class="border-t border-[var(--line)]">
              <td class="px-[var(--space-3)] py-[var(--space-3)] text-[length:var(--text-xs)] text-[var(--ink-soft)] whitespace-nowrap">
                {{ formatDateTime(o.verifiedAt) }}
              </td>
              <td class="px-[var(--space-3)] py-[var(--space-3)] font-semibold text-[var(--ink)]">{{ o.code }}</td>
              <td class="px-[var(--space-3)] py-[var(--space-3)]">{{ o.tenantName }}</td>
              <td class="px-[var(--space-3)] py-[var(--space-3)]">{{ o.buyerName }}</td>
              <td class="px-[var(--space-3)] py-[var(--space-3)]">{{ o.paymentMethod === 'qris' ? 'QRIS' : 'Tunai' }}</td>
              <td class="px-[var(--space-3)] py-[var(--space-3)] text-right font-semibold whitespace-nowrap">{{ formatRupiah(o.total) }}</td>
              <td class="px-[var(--space-3)] py-[var(--space-3)] text-[length:var(--text-xs)] text-[var(--ink-soft)] break-all">
                {{ o.verifiedBy ?? '—' }}
              </td>
              <td class="px-[var(--space-3)] py-[var(--space-3)]">
                <StatusBadge :tone="PAYMENT_STATUS_META[o.paymentStatus]?.tone ?? 'neutral'">
                  {{ PAYMENT_STATUS_META[o.paymentStatus]?.label ?? o.paymentStatus }}
                </StatusBadge>
              </td>
              <td class="px-[var(--space-3)] py-[var(--space-3)] text-right">
                <BaseButton size="sm" variant="ghost" @click="selectedId = o.id">Detail</BaseButton>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </CardSection>

    <ModalDialog :open="Boolean(selected)" :title="selected ? `Detail ${selected.code}` : ''" @close="selectedId = null">
      <CashierOrderDetail v-if="selected" :order="selected" />
    </ModalDialog>

  </div>
</template>