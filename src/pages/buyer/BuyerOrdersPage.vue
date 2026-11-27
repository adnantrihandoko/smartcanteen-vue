<script setup>
import { computed, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useOrdersStore, ORDER_STATUS_META, PAYMENT_STATUS_META } from '../../stores/orders'
import { formatDateTime, formatRupiah } from '../../utils/format'
import PageHeader from '../../components/atoms/PageHeader.vue'
import EmptyState from '../../components/atoms/EmptyState.vue'
import CardSection from '../../components/atoms/CardSection.vue'
import OrderCard from '../../components/molecules/OrderCard.vue'
import OrderTimeline from '../../components/molecules/OrderTimeline.vue'
import StatusBadge from '../../components/atoms/StatusBadge.vue'
import BaseButton from '../../components/atoms/BaseButton.vue'
import AppIcon from '../../components/atoms/AppIcon.vue'
import ConfirmDialog from '../../components/molecules/ConfirmDialog.vue'

const route = useRoute()
const ordersStore = useOrdersStore()

const order = computed(() =>
  route.params.orderId ? ordersStore.findBuyerOrder(route.params.orderId) : null
)
const activeOrders = computed(() => ordersStore.activeOrders)

const canCancel = computed(() => {
  const o = order.value
  if (!o) return false
  return ['new', 'preparing'].includes(o.orderStatus) && o.paymentStatus === 'pending'
})

const canConfirmQris = computed(() => {
  const o = order.value
  return Boolean(o && o.paymentMethod === 'qris' && o.paymentStatus === 'pending'
    && ['new', 'preparing', 'ready'].includes(o.orderStatus))
})

const dialog = ref({ open: false, mode: '', title: '', message: '', confirmLabel: 'Konfirmasi', variant: 'primary' })

function showNotice(message) {
  dialog.value = { open: true, mode: 'notice', title: 'Pemberitahuan', message, confirmLabel: 'Mengerti', variant: 'primary' }
}

function confirmQrisPayment() {
  if (!order.value) return
  const ok = ordersStore.buyerConfirmPayment(order.value.id)
  if (!ok) showNotice('Tidak dapat mengonfirmasi pembayaran saat ini.')
}

function askCancel() {
  if (!order.value) return
  dialog.value = {
    open: true, mode: 'cancel', title: 'Batalkan pesanan',
    message: `Batalkan pesanan ${order.value.code}? Tindakan ini tidak dapat dibatalkan.`,
    confirmLabel: 'Batalkan pesanan', variant: 'danger',
  }
}

function closeDialog() {
  dialog.value = { ...dialog.value, open: false }
}

function confirmDialog() {
  const mode = dialog.value.mode
  closeDialog()
  if (mode === 'cancel' && order.value) {
    const ok = ordersStore.cancelOrder(order.value.id)
    if (!ok) showNotice('Pesanan tidak dapat dibatalkan pada tahap ini.')
  }
}
</script>

<template>
  <template v-if="route.params.orderId && order">
    <RouterLink to="/pembeli/pesanan" class="btn btn--secondary btn--sm">
      <AppIcon name="ArrowLeft" :size="16" /> Semua pesanan
    </RouterLink>

    <PageHeader :title="`Pesanan ${order.code}`" :description="`Dibuat ${formatDateTime(order.createdAt)}`" />

    <CardSection>
      <div class="row">
        <StatusBadge :tone="ORDER_STATUS_META[order.orderStatus]?.tone ?? 'neutral'">
          {{ ORDER_STATUS_META[order.orderStatus]?.label ?? order.orderStatus }}
        </StatusBadge>
        <StatusBadge :tone="PAYMENT_STATUS_META[order.paymentStatus]?.tone ?? 'neutral'">
          Pembayaran: {{ PAYMENT_STATUS_META[order.paymentStatus]?.label ?? order.paymentStatus }}
        </StatusBadge>
      </div>

      <p v-if="order.orderStatus === 'rejected'" class="notice notice--danger" role="alert">
        <AppIcon name="AlertCircle" :size="18" />
        <span>Pesanan ini ditolak oleh tenant.</span>
      </p>
      <p v-else-if="order.orderStatus === 'cancelled'" class="notice" role="status">
        <AppIcon name="Info" :size="18" />
        <span>Pesanan ini telah dibatalkan.</span>
      </p>
    </CardSection>

    <CardSection title="Pembayaran">
      <div v-if="canConfirmQris" class="flex flex-col items-center gap-[var(--space-3)] text-center">
        <div class="mx-auto flex aspect-square w-full max-w-[220px] flex-col items-center justify-center rounded-[var(--radius-md)] border-2 border-dashed border-[var(--green-700)] bg-[var(--green-50)]">
          <AppIcon name="QrCode" :size="96" class="text-[var(--green-800)]" />
          <p class="mt-1 text-[length:var(--text-xs)] font-semibold text-[var(--ink-soft)]">{{ order.code }}</p>
        </div>
        <p class="text-[length:var(--text-sm)] text-[var(--ink)]">
          Scan QR di aplikasi e-wallet Anda.<br />
          Nominal: <strong>{{ formatRupiah(order.total) }}</strong>
        </p>
        <p class="notice">
          <AppIcon name="Info" :size="18" />
          <span>Setelah membayar, konfirmasi di bawah agar kasir dapat memverifikasi pesanan Anda.</span>
        </p>
        <BaseButton @click="confirmQrisPayment">
          <AppIcon name="Check" :size="16" /> Saya Sudah Bayar
        </BaseButton>
      </div>

      <div v-else-if="order.paymentMethod === 'tunai' && order.paymentStatus === 'pending'" class="flex flex-col items-center gap-[var(--space-3)] text-center">
        <AppIcon name="Banknote" :size="72" class="text-[var(--green-800)]" />
        <p class="text-[length:var(--text-sm)] text-[var(--ink)]">
          Tunjukkan kode pesanan <strong>{{ order.code }}</strong> di kasir.<br />
          Bayar tunai sejumlah <strong>{{ formatRupiah(order.total) }}</strong>.
        </p>
        <p class="notice">
          <AppIcon name="Info" :size="18" />
          <span>Kasir akan menandai pembayaran Anda sebagai lunas setelah uang diterima.</span>
        </p>
      </div>

      <p v-else-if="order.paymentStatus === 'awaiting_verification'" class="notice">
        <AppIcon name="Clock3" :size="18" />
        <span>Pembayaran sedang menunggu verifikasi kasir.</span>
      </p>

      <p v-else-if="order.paymentStatus === 'paid'" class="notice">
        <AppIcon name="ShieldCheck" :size="18" />
        <span><strong>Lunas</strong> — diverifikasi {{ formatDateTime(order.verifiedAt) }}.</span>
      </p>

      <p v-else-if="order.paymentStatus === 'failed'" class="notice notice--danger" role="alert">
        <AppIcon name="XCircle" :size="18" />
        <span>Pembayaran ditolak. {{ order.verificationNote || 'Hubungi kasir untuk informasi.' }}</span>
      </p>
    </CardSection>

    <CardSection title="Progres pesanan">
      <OrderTimeline :order="order" />
    </CardSection>

    <div class="grid grid--split">
      <CardSection title="Data pesanan">
        <dl class="details">
          <div><dt>Nama pembeli</dt><dd>{{ order.buyerName }}</dd></div>
          <div><dt>Nomor WhatsApp</dt><dd>+{{ order.whatsapp }}</dd></div>
          <div><dt>Nama tenant</dt><dd>{{ order.tenantName }}</dd></div>
          <div v-if="order.tableCode"><dt>Meja</dt><dd>{{ order.tableCode }}</dd></div>
          <div><dt>Metode pembayaran</dt><dd>{{ order.paymentMethod === 'qris' ? 'QRIS' : 'Tunai' }}</dd></div>
          <div v-if="order.note"><dt>Catatan</dt><dd>{{ order.note }}</dd></div>
        </dl>
      </CardSection>

      <CardSection title="Rincian pesanan">
        <ul class="summary-list">
          <li v-for="item in order.items" :key="item.productId">
            <span>{{ item.productName }}<small>{{ item.quantity }} × {{ formatRupiah(item.unitPrice) }}</small></span>
            <span class="price">{{ formatRupiah(item.subtotal) }}</span>
          </li>
        </ul>
        <dl class="totals">
          <div class="totals__grand"><dt>Total pembayaran</dt><dd class="price">{{ formatRupiah(order.total) }}</dd></div>
        </dl>
      </CardSection>
    </div>

    <div class="flex flex-wrap gap-2">
      <RouterLink to="/pembeli/menu" class="btn btn--primary">Buat pesanan lain</RouterLink>
      <BaseButton v-if="canCancel" variant="ghost" @click="askCancel">Batalkan pesanan</BaseButton>
    </div>
  </template>

  <template v-else-if="route.params.orderId">
    <PageHeader title="Pesanan Saya" description="Pantau pesanan yang sedang berjalan." />
    <div class="card">
      <EmptyState icon="ReceiptText" title="Pesanan tidak ditemukan" description="Pesanan mungkin sudah dihapus atau bukan milik akun ini.">
        <RouterLink to="/pembeli/pesanan" class="btn btn--secondary btn--sm">Semua pesanan</RouterLink>
      </EmptyState>
    </div>
  </template>

  <template v-else>
    <PageHeader title="Pesanan Saya" description="Pantau pesanan yang sedang berjalan." />

    <div v-if="activeOrders.length" class="flex flex-col gap-[var(--space-3)]">
      <OrderCard v-for="o in activeOrders" :key="o.id" :order="o" />
    </div>
    <div v-else class="card">
      <EmptyState icon="ClipboardList" title="Belum ada pesanan aktif" description="Pesanan yang Anda konfirmasi akan tampil di sini.">
        <RouterLink to="/pembeli/menu" class="btn btn--primary">Lihat menu kantin</RouterLink>
      </EmptyState>
    </div>

  </template>

  <ConfirmDialog
    :open="dialog.open"
    :title="dialog.title"
    :message="dialog.message"
    :confirm-label="dialog.confirmLabel"
    :variant="dialog.variant"
    :hide-cancel="dialog.mode === 'notice'"
    @confirm="confirmDialog"
    @cancel="closeDialog"
  />
</template>