<script setup>
import { computed, ref } from 'vue'
import PageHeader from '../../components/atoms/PageHeader.vue'
import CardSection from '../../components/atoms/CardSection.vue'
import EmptyState from '../../components/atoms/EmptyState.vue'
import StatusBadge from '../../components/atoms/StatusBadge.vue'
import BaseButton from '../../components/atoms/BaseButton.vue'
import ModalDialog from '../../components/molecules/ModalDialog.vue'
import CashierOrderDetail from '../../components/molecules/CashierOrderDetail.vue'
import ConfirmDialog from '../../components/molecules/ConfirmDialog.vue'
import { formatDateTime, formatRupiah } from '../../utils/format'
import { useAuthStore } from '../../stores/auth'
import { useOrdersStore, PAYMENT_STATUS_META, ORDER_STATUS_META } from '../../stores/orders'

const auth = useAuthStore()
const ordersStore = useOrdersStore()

const search = ref('')
const statusFilter = ref('semua')
const selectedId = ref(null)
const busy = ref(false)
const feedback = ref(null)

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return [...ordersStore.orders]
    .filter((o) => {
      if (statusFilter.value !== 'semua' && o.paymentStatus !== statusFilter.value) return false
      if (!q) return true
      const hay = `${o.code} ${o.buyerName} ${o.tenantName}`.toLowerCase()
      return hay.includes(q)
    })
    .sort((a, b) => b.createdAt - a.createdAt)
})

const selected = computed(() =>
  selectedId.value ? ordersStore.findOrder(selectedId.value) : null
)

function openDetail(o) { selectedId.value = o.id; feedback.value = null }
function closeDetail() { selectedId.value = null }

const dialog = ref({ open: false, mode: '', order: null, title: '', message: '', confirmLabel: 'Konfirmasi', variant: 'primary' })

function askVerify(o) {
  if (!o || busy.value) return
  closeDetail()
  dialog.value = o.paymentMethod === 'tunai'
    ? {
        open: true, mode: 'verify', order: o,
        title: 'Terima pembayaran tunai',
        message: `Pastikan uang sejumlah ${formatRupiah(o.total)} sudah diterima untuk pesanan ${o.code}.`,
        confirmLabel: 'Terima pembayaran', variant: 'primary',
      }
    : {
        open: true, mode: 'verify', order: o,
        title: 'Verifikasi pembayaran QRIS',
        message: `Verifikasi pembayaran QRIS pesanan ${o.code} sejumlah ${formatRupiah(o.total)}?`,
        confirmLabel: 'Verifikasi', variant: 'primary',
      }
}

function askReject(o) {
  if (!o || busy.value) return
  closeDetail()
  dialog.value = {
    open: true, mode: 'reject', order: o,
    title: 'Tolak pembayaran',
    message: `Pembayaran pesanan ${o.code} akan ditolak. Berikan alasan jika diperlukan.`,
    confirmLabel: 'Tolak pembayaran', variant: 'danger',
  }
}

function closeDialog() {
  dialog.value = { ...dialog.value, open: false }
}

function confirmDialog(reason) {
  const current = dialog.value
  closeDialog()
  const o = current.order
  if (!o) return

  busy.value = true
  try {
    const ok = current.mode === 'verify'
      ? ordersStore.verifyPayment(o.id, auth.user?.email ?? 'kasir@smartcanteen.demo')
      : ordersStore.rejectPayment(o.id, auth.user?.email ?? 'kasir@smartcanteen.demo', typeof reason === 'string' ? reason : '')
    feedback.value = ok
      ? current.mode === 'verify'
        ? { tone: 'success', text: `Pesanan ${o.code} berhasil diverifikasi.` }
        : { tone: 'error', text: `Pembayaran ${o.code} ditolak.` }
      : { tone: 'error', text: `Gagal memproses ${o.code}.` }
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="flex min-w-0 w-full flex-col gap-[var(--space-5)]">
    <PageHeader title="Daftar Pesanan" description="Pesanan dari seluruh tenant kantin." />

    <p v-if="feedback" :class="['notice', feedback.tone === 'error' ? 'notice--danger' : '']" role="status">
      <span>{{ feedback.text }}</span>
    </p>

    <div class="toolbar flex flex-col gap-[var(--space-3)] sm:flex-row sm:items-end">
      <div class="field w-full sm:max-w-xs">
        <label for="cashier-search" class="field__label">Cari pesanan</label>
        <input id="cashier-search" v-model="search" class="input" placeholder="Kode, pembeli, atau tenant…" />
      </div>
      <div class="field w-full sm:max-w-[220px]">
        <label for="cashier-payment-status" class="field__label">Status pembayaran</label>
        <select id="cashier-payment-status" v-model="statusFilter" class="input">
          <option value="semua">Semua</option>
          <option value="pending">Belum dibayar</option>
          <option value="awaiting_verification">Menunggu verifikasi</option>
          <option value="paid">Lunas</option>
          <option value="failed">Gagal / Ditolak</option>
        </select>
      </div>
    </div>

    <CardSection title="Pesanan" :flush="true" :subtitle="`${filtered.length} hasil`" class="min-w-0">
      <EmptyState v-if="!filtered.length" icon="ClipboardList" title="Belum ada pesanan"
        :description="search || statusFilter !== 'semua'
          ? 'Tidak ada pesanan yang cocok dengan filter.'
          : 'Pesanan baru akan tampil di tabel ini.'" />

      <div v-else class="w-full min-w-0 overflow-x-auto">
        <table class="w-full min-w-[880px] text-left text-[length:var(--text-sm)]">
          <thead class="bg-[var(--green-50)] text-[length:var(--text-xs)] uppercase tracking-wide text-[var(--ink-soft)]">
            <tr>
              <th class="px-[var(--space-3)] py-[var(--space-3)]">No. pesanan</th>
              <th class="px-[var(--space-3)] py-[var(--space-3)]">Pembeli</th>
              <th class="px-[var(--space-3)] py-[var(--space-3)]">Tenant</th>
              <th class="px-[var(--space-3)] py-[var(--space-3)] text-right">Total</th>
              <th class="px-[var(--space-3)] py-[var(--space-3)]">Metode</th>
              <th class="px-[var(--space-3)] py-[var(--space-3)]">Status bayar</th>
              <th class="px-[var(--space-3)] py-[var(--space-3)]">Status pesanan</th>
              <th class="px-[var(--space-3)] py-[var(--space-3)] text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="o in filtered" :key="o.id" class="border-t border-[var(--line)]">
              <td class="px-[var(--space-3)] py-[var(--space-3)]">
                <p class="font-semibold text-[var(--ink)]">{{ o.code }}</p>
                <p class="text-[length:var(--text-xs)] text-[var(--ink-soft)]">{{ formatDateTime(o.createdAt) }}</p>
              </td>
              <td class="px-[var(--space-3)] py-[var(--space-3)]">{{ o.buyerName }}</td>
              <td class="px-[var(--space-3)] py-[var(--space-3)]">{{ o.tenantName }}</td>
              <td class="px-[var(--space-3)] py-[var(--space-3)] text-right font-semibold whitespace-nowrap">{{ formatRupiah(o.total) }}</td>
              <td class="px-[var(--space-3)] py-[var(--space-3)]">{{ o.paymentMethod === 'qris' ? 'QRIS' : 'Tunai' }}</td>
              <td class="px-[var(--space-3)] py-[var(--space-3)]">
                <StatusBadge :tone="PAYMENT_STATUS_META[o.paymentStatus]?.tone ?? 'neutral'">
                  {{ PAYMENT_STATUS_META[o.paymentStatus]?.label ?? o.paymentStatus }}
                </StatusBadge>
              </td>
              <td class="px-[var(--space-3)] py-[var(--space-3)]">
                <StatusBadge :tone="ORDER_STATUS_META[o.orderStatus]?.tone ?? 'neutral'">
                  {{ ORDER_STATUS_META[o.orderStatus]?.label ?? o.orderStatus }}
                </StatusBadge>
              </td>
              <td class="px-[var(--space-3)] py-[var(--space-3)] text-right">
                <BaseButton size="sm" variant="ghost" @click="openDetail(o)">Detail</BaseButton>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </CardSection>

    <ModalDialog :open="Boolean(selected)" :title="selected ? `Detail ${selected.code}` : ''" @close="closeDetail">
      <CashierOrderDetail v-if="selected" :order="selected" :busy="busy" show-actions
        @verify="askVerify(selected)" @reject="askReject(selected)" />
    </ModalDialog>

    <ConfirmDialog
      :open="dialog.open"
      :title="dialog.title"
      :message="dialog.message"
      :confirm-label="dialog.confirmLabel"
      :variant="dialog.variant"
      :reason="dialog.mode === 'reject'"
      :busy="busy"
      @confirm="confirmDialog"
      @cancel="closeDialog"
    />

  </div>
</template>