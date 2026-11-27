<script setup>
import AppIcon from '../atoms/AppIcon.vue'
import StatusBadge from '../atoms/StatusBadge.vue'
import BaseButton from '../atoms/BaseButton.vue'
import { formatDateTime, formatRupiah } from '../../utils/format'
import { ORDER_STATUS_META, PAYMENT_STATUS_META } from '../../stores/orders'

const props = defineProps({
  order: { type: Object, required: true },
  busy: { type: Boolean, default: false },
  showActions: { type: Boolean, default: false },
})
defineEmits(['verify', 'reject'])

const canAct = () =>
  props.showActions
  && ['pending', 'awaiting_verification'].includes(props.order.paymentStatus)
  && ['new', 'preparing', 'ready'].includes(props.order.orderStatus)
</script>

<template>
  <div class="flex flex-col gap-[var(--space-4)]">
    <div class="flex flex-wrap items-center gap-2">
      <StatusBadge :tone="PAYMENT_STATUS_META[order.paymentStatus]?.tone ?? 'neutral'">
        {{ PAYMENT_STATUS_META[order.paymentStatus]?.label ?? order.paymentStatus }}
      </StatusBadge>
      <StatusBadge :tone="ORDER_STATUS_META[order.orderStatus]?.tone ?? 'neutral'">
        {{ ORDER_STATUS_META[order.orderStatus]?.label ?? order.orderStatus }}
      </StatusBadge>
    </div>

    <div>
      <p class="flex items-center gap-2 text-[length:var(--text-lg)] font-bold text-[var(--ink)]">
        <AppIcon name="ReceiptText" :size="18" /> {{ order.code }}
      </p>
      <p class="text-[length:var(--text-xs)] text-[var(--ink-soft)]">
        Dibuat {{ formatDateTime(order.createdAt) }}
      </p>
    </div>

    <p v-if="order.buyerConfirmedAt && order.paymentStatus === 'awaiting_verification'" class="notice">
      <AppIcon name="Check" :size="18" />
      <span>
        Pembeli menyatakan sudah membayar pada {{ formatDateTime(order.buyerConfirmedAt) }}.
        Cocokkan dengan mutasi QRIS Anda sebelum verifikasi.
      </span>
    </p>

    <p v-if="order.paymentStatus === 'pending' && order.paymentMethod === 'tunai'" class="notice">
      <AppIcon name="Banknote" :size="18" />
      <span>Pembeli memilih pembayaran tunai. Terima uang sejumlah <strong>{{ formatRupiah(order.total) }}</strong> sebelum menekan tombol verifikasi.</span>
    </p>

    <dl class="details">
      <div><dt>Pembeli</dt><dd>{{ order.buyerName }}</dd></div>
      <div><dt>WhatsApp</dt><dd>+{{ order.whatsapp }}</dd></div>
      <div><dt>Tenant</dt><dd>{{ order.tenantName }}</dd></div>
      <div v-if="order.tableCode"><dt>Meja</dt><dd>{{ order.tableCode }}</dd></div>
      <div v-if="order.queueNumber"><dt>Antrean</dt><dd>{{ order.queueNumber }}</dd></div>
      <div><dt>Metode bayar</dt><dd>{{ order.paymentMethod === 'qris' ? 'QRIS' : 'Tunai' }}</dd></div>
      <div v-if="order.note"><dt>Catatan</dt><dd>{{ order.note }}</dd></div>
    </dl>

    <ul class="summary-list">
      <li v-for="it in order.items" :key="it.productId">
        <span>{{ it.productName }}<small>{{ it.quantity }} × {{ formatRupiah(it.unitPrice) }}</small></span>
        <span class="price">{{ formatRupiah(it.subtotal) }}</span>
      </li>
    </ul>

    <dl class="totals">
      <div class="totals__grand">
        <dt>Total</dt>
        <dd class="price">{{ formatRupiah(order.total) }}</dd>
      </div>
    </dl>

    <p v-if="order.verifiedAt" class="notice">
      <AppIcon name="ShieldCheck" :size="18" />
      <span>
        {{ order.paymentStatus === 'paid' ? 'Diverifikasi' : 'Ditolak' }}
        oleh {{ order.verifiedBy ?? 'kasir' }} pada {{ formatDateTime(order.verifiedAt) }}.
        <template v-if="order.verificationNote"> Catatan: {{ order.verificationNote }}.</template>
      </span>
    </p>

    <div v-if="canAct()" class="flex flex-wrap justify-end gap-2">
      <BaseButton variant="ghost" :disabled="busy" @click="$emit('reject')">Tolak</BaseButton>
      <BaseButton :disabled="busy" @click="$emit('verify')">
        <AppIcon name="BadgeCheck" :size="16" />
        {{ order.paymentMethod === 'tunai' ? 'Terima pembayaran tunai' : 'Verifikasi pembayaran' }}
      </BaseButton>
    </div>
  </div>
</template>