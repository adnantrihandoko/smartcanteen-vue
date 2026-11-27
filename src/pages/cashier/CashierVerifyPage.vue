<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import PageHeader from '../../components/atoms/PageHeader.vue'
import CardSection from '../../components/atoms/CardSection.vue'
import EmptyState from '../../components/atoms/EmptyState.vue'
import StatusBadge from '../../components/atoms/StatusBadge.vue'
import CashierOrderDetail from '../../components/molecules/CashierOrderDetail.vue'
import ConfirmDialog from '../../components/molecules/ConfirmDialog.vue'
import { formatRupiah } from '../../utils/format'
import { useAuthStore } from '../../stores/auth'
import { useOrdersStore, PAYMENT_STATUS_META } from '../../stores/orders'

const route = useRoute()
const auth = useAuthStore()
const ordersStore = useOrdersStore()

const priority = { awaiting_verification: 0, pending: 1 }
const queue = computed(() =>
  [...ordersStore.pendingPayments].sort((a, b) => {
    const pa = priority[a.paymentStatus] ?? 2
    const pb = priority[b.paymentStatus] ?? 2
    if (pa !== pb) return pa - pb
    return a.createdAt - b.createdAt
  })
)

const selectedId = ref(null)
const busy = ref(false)
const feedback = ref(null)

const selected = computed(() =>
  selectedId.value ? ordersStore.findOrder(selectedId.value) : null
)

function initSelection() {
  const qid = route.query.id
  const fromQuery = qid ? queue.value.find((o) => o.id === qid) : null
  if (fromQuery) { selectedId.value = fromQuery.id; return }
  if (!queue.value.find((o) => o.id === selectedId.value)) {
    selectedId.value = queue.value[0]?.id ?? null
  }
}
initSelection()

watch(queue, () => {
  if (!queue.value.find((o) => o.id === selectedId.value)) {
    selectedId.value = queue.value[0]?.id ?? null
  }
})
watch(selectedId, () => { feedback.value = null })
watch(() => route.query.id, initSelection)

const dialog = ref({ open: false, mode: '', order: null, title: '', message: '', confirmLabel: 'Konfirmasi', variant: 'primary' })

function askVerify(o) {
  if (!o || busy.value) return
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
      : { tone: 'error', text: `Gagal memproses ${o.code}. Status mungkin sudah berubah.` }
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="flex min-w-0 w-full flex-col gap-[var(--space-5)]">
    <PageHeader title="Verifikasi Pembayaran" description="Periksa pembayaran sebelum pesanan dinyatakan lunas." />

    <p v-if="feedback" :class="['notice', feedback.tone === 'error' ? 'notice--danger' : '']" role="status">
      <span>{{ feedback.text }}</span>
    </p>

    <div class="grid grid--split">
      <CardSection title="Antrean" :subtitle="`${queue.length} pesanan`" class="min-w-0">
        <EmptyState v-if="!queue.length" icon="CheckCircle2" title="Antrean kosong"
          description="Semua pembayaran sudah diproses. Pembayaran baru akan muncul di sini." />

        <ul v-else class="flex min-w-0 flex-col gap-[var(--space-2)]">
          <li v-for="o in queue" :key="o.id">
            <button type="button" :aria-pressed="selectedId === o.id" @click="selectedId = o.id"
              class="w-full min-w-0 rounded-[var(--radius-md)] border p-[var(--space-3)] text-left transition-colors"
              :class="selectedId === o.id
                ? 'border-[var(--green-700)] bg-[var(--green-50)]'
                : 'border-[var(--line)] bg-[var(--white)] hover:border-[var(--green-500)]'">
              <p class="flex items-center justify-between gap-2 text-[length:var(--text-sm)] font-bold text-[var(--ink)]">
                <span>{{ o.code }}</span>
                <span>{{ formatRupiah(o.total) }}</span>
              </p>
              <p class="mt-1 text-[length:var(--text-xs)] text-[var(--ink-soft)] break-words">
                {{ o.buyerName }} · {{ o.tenantName }} · {{ o.paymentMethod === 'qris' ? 'QRIS' : 'Tunai' }}
              </p>
              <div class="mt-2">
                <StatusBadge :tone="PAYMENT_STATUS_META[o.paymentStatus]?.tone ?? 'neutral'">
                  {{ PAYMENT_STATUS_META[o.paymentStatus]?.label ?? o.paymentStatus }}
                </StatusBadge>
              </div>
            </button>
          </li>
        </ul>
      </CardSection>

      <CardSection title="Detail pembayaran" class="min-w-0">
        <EmptyState v-if="!selected" icon="ReceiptText" title="Belum ada pesanan dipilih"
          description="Pilih pesanan dari antrean untuk melihat detailnya." />

        <CashierOrderDetail v-else :order="selected" :busy="busy" show-actions
          @verify="askVerify(selected)" @reject="askReject(selected)" />
      </CardSection>
    </div>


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