<script setup>
import { computed, ref } from 'vue'
import PageHeader from '../../components/atoms/PageHeader.vue'
import CardSection from '../../components/atoms/CardSection.vue'
import EmptyState from '../../components/atoms/EmptyState.vue'
import StatusBadge from '../../components/atoms/StatusBadge.vue'
import BaseButton from '../../components/atoms/BaseButton.vue'
import AppIcon from '../../components/atoms/AppIcon.vue'
import { useAuthStore } from '../../stores/auth'
import { useOrdersStore, ORDER_STATUS_META, PAYMENT_STATUS_META } from '../../stores/orders'
import ConfirmDialog from '../../components/molecules/ConfirmDialog.vue'

const auth = useAuthStore()
const orders = useOrdersStore()

const sellerEmail = computed(() => auth.user?.email ?? '')
const sellerOrders = computed(() =>
  orders.orders.filter((o) => o.tenantEmail === sellerEmail.value)
)

const columns = computed(() => [
  { key: 'new', title: 'Baru', tone: 'warning', icon: 'ClipboardList', text: 'Pesanan yang menunggu diterima.', items: sellerOrders.value.filter((o) => o.orderStatus === 'new') },
  { key: 'preparing', title: 'Disiapkan', tone: 'info', icon: 'CookingPot', text: 'Pesanan yang sedang dimasak.', items: sellerOrders.value.filter((o) => o.orderStatus === 'preparing') },
  { key: 'ready', title: 'Siap diambil', tone: 'success', icon: 'PackageCheck', text: 'Pesanan yang menunggu pembeli.', items: sellerOrders.value.filter((o) => o.orderStatus === 'ready') },
])

const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n ?? 0)
const relTime = (ts) => {
  const m = Math.floor((Date.now() - ts) / 60000)
  if (m < 1) return 'baru saja'
  if (m < 60) return `${m} mnt lalu`
  const h = Math.floor(m / 60)
  return h < 24 ? `${h} jam lalu` : `${Math.floor(h / 24)} hari lalu`
}

const isPaid = (o) => o.paymentStatus === 'paid'

const dialog = ref({ open: false, mode: '', title: '', message: '', confirmLabel: 'Konfirmasi', variant: 'primary', hideCancel: false, order: null })

function showNotice(message) {
  dialog.value = {
    open: true, mode: 'notice', title: 'Pemberitahuan', message,
    confirmLabel: 'Mengerti', variant: 'primary', hideCancel: true, order: null,
  }
}

function accept(o) {
  const ok = orders.updateOrderStatus(o.id, 'preparing')
  if (!ok) showNotice('Pembayaran belum diverifikasi kasir. Tidak dapat menerima pesanan ini.')
}

function askReject(o) {
  dialog.value = {
    open: true, mode: 'reject', title: 'Tolak pesanan',
    message: `Tolak pesanan ${o.code}? Pesanan ini tidak akan diproses lebih lanjut.`,
    confirmLabel: 'Tolak pesanan', variant: 'danger', hideCancel: false, order: o,
  }
}

function closeDialog() {
  dialog.value = { ...dialog.value, open: false }
}

function confirmDialog() {
  const current = dialog.value
  closeDialog()
  if (current.mode === 'reject' && current.order) {
    const ok = orders.updateOrderStatus(current.order.id, 'rejected')
    if (!ok) showNotice('Pesanan tidak dapat ditolak (mungkin sudah lunas).')
  }
}

function markReady(o) { orders.updateOrderStatus(o.id, 'ready') }
function complete(o) {
  const ok = orders.updateOrderStatus(o.id, 'completed')
  if (!ok) showNotice('Pesanan belum lunas. Tidak bisa diselesaikan.')
}
</script>

<template>
  <div class="flex min-w-0 w-full flex-col gap-[var(--space-5)]">
    <PageHeader title="Manajemen Pesanan" description="Alur pesanan dari masuk sampai siap diambil." />

    <div class="grid grid--3 !grid-cols-1 md:!grid-cols-3">
      <CardSection v-for="col in columns" :key="col.key" :title="col.title" class="min-w-0">
        <template #action>
          <StatusBadge :tone="col.tone">{{ col.items.length }}</StatusBadge>
        </template>

        <EmptyState v-if="col.items.length === 0" :icon="col.icon" title="Tidak ada pesanan" :description="col.text" />

        <ul v-else class="flex min-w-0 flex-col gap-[var(--space-3)]">
          <li v-for="o in col.items" :key="o.id"
              class="flex min-w-0 flex-col gap-2 rounded-[var(--radius-md)] border border-[var(--line)] p-[var(--space-3)]">
            <div class="flex min-w-0 items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="text-[length:var(--text-sm)] font-bold text-[var(--ink)] break-words">{{ o.code }}</p>
                <p class="text-[length:var(--text-xs)] text-[var(--ink-soft)] break-words">
                  {{ o.buyerName }} · {{ relTime(o.createdAt) }}<template v-if="o.tableCode"> · Meja {{ o.tableCode }}</template><template v-if="o.queueNumber"> · Antrean {{ o.queueNumber }}</template>
                </p>
              </div>
              <StatusBadge :tone="PAYMENT_STATUS_META[o.paymentStatus]?.tone ?? 'neutral'" class="shrink-0">
                {{ PAYMENT_STATUS_META[o.paymentStatus]?.label ?? o.paymentStatus }}
              </StatusBadge>
            </div>

            <ul class="min-w-0 break-words text-[length:var(--text-xs)] text-[var(--ink-soft)]">
              <li v-for="it in o.items" :key="it.productId" class="break-words">
                {{ it.quantity }}× {{ it.productName }} — {{ fmt(it.unitPrice * it.quantity) }}
              </li>
            </ul>

            <p v-if="o.note" class="rounded-[var(--radius-md)] bg-[var(--green-50)] px-2 py-1 text-[length:var(--text-xs)] italic text-[var(--ink-soft)] break-words">
              "{{ o.note }}"
            </p>

            <p v-if="col.key === 'new' && !isPaid(o)"
               class="flex items-start gap-1.5 rounded-[var(--radius-md)] bg-[var(--cream-deep)] px-2 py-1.5 text-[length:var(--text-xs)] text-[var(--ink-soft)]"
               role="status">
              <AppIcon name="Clock3" :size="14" class="shrink-0 mt-px" />
              <span class="break-words">Menunggu verifikasi pembayaran dari kasir sebelum bisa diproses.</span>
            </p>

            <div class="flex min-w-0 flex-wrap items-center justify-between gap-2">
              <span class="text-[length:var(--text-sm)] font-bold text-[var(--ink)] whitespace-nowrap">{{ fmt(o.total) }}</span>
              <div class="flex flex-wrap gap-1">
                <template v-if="col.key === 'new'">
                  <BaseButton size="sm" variant="ghost" @click="askReject(o)">Tolak</BaseButton>
                  <BaseButton size="sm" :disabled="!isPaid(o)"
                              :title="!isPaid(o) ? 'Menunggu verifikasi pembayaran kasir' : ''" @click="accept(o)">
                    <AppIcon name="Check" :size="14" /> Terima
                  </BaseButton>
                </template>
                <BaseButton v-else-if="col.key === 'preparing'" size="sm" @click="markReady(o)">
                  <AppIcon name="PackageCheck" :size="14" /> Siap
                </BaseButton>
                <BaseButton v-else-if="col.key === 'ready'" size="sm" @click="complete(o)">
                  <AppIcon name="CheckCheck" :size="14" /> Selesai
                </BaseButton>
              </div>
            </div>
          </li>
        </ul>
      </CardSection>
    </div>


    <ConfirmDialog
      :open="dialog.open"
      :title="dialog.title"
      :message="dialog.message"
      :confirm-label="dialog.confirmLabel"
      :variant="dialog.variant"
      :hide-cancel="dialog.hideCancel"
      @confirm="confirmDialog"
      @cancel="closeDialog"
    />
  </div>
</template>