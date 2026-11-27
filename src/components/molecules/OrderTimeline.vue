<script setup>
import { computed } from 'vue'
import AppIcon from '../atoms/AppIcon.vue'

const props = defineProps({
  order: { type: Object, required: true },
})

const steps = computed(() => {
  const o = props.order
  const paid = o.paymentStatus === 'paid'
  const failed = o.paymentStatus === 'failed'
  const waitingVerify = o.paymentStatus === 'awaiting_verification'
  const preparing = ['preparing', 'ready', 'completed'].includes(o.orderStatus)
  const ready = ['ready', 'completed'].includes(o.orderStatus)
  const done = o.orderStatus === 'completed'
  const orderClosed = o.orderStatus === 'rejected' || o.orderStatus === 'cancelled'

  return [
    { key: 'created', label: 'Pesanan dibuat', done: true, icon: 'ReceiptText' },
    {
      key: 'paid',
      label: failed
        ? (o.verificationNote ? `Pembayaran ditolak: ${o.verificationNote}` : 'Pembayaran ditolak')
        : paid ? 'Pembayaran diverifikasi'
        : waitingVerify ? 'Pembayaran menunggu verifikasi kasir'
        : 'Menunggu pembayaran',
      done: paid,
      active: waitingVerify,
      danger: failed,
      icon: paid ? 'ShieldCheck' : failed ? 'XCircle' : waitingVerify ? 'Clock3' : 'Wallet',
    },
    { key: 'preparing', label: 'Pesanan diproses tenant', done: preparing && !orderClosed, icon: 'CookingPot' },
    { key: 'ready', label: 'Siap diambil', done: ready && !orderClosed, icon: 'PackageCheck' },
    {
      key: 'completed',
      label: orderClosed
        ? (o.orderStatus === 'rejected' ? 'Ditolak tenant' : 'Dibatalkan')
        : (done && !paid) ? 'Selesai (belum lunas)'
        : 'Selesai',
      done: done && paid,
      danger: orderClosed,
      icon: orderClosed ? 'X' : 'CheckCheck',
    },
  ]
})
</script>

<template>
  <ol class="flex flex-col gap-0" aria-label="Progres pesanan">
    <li v-for="(s, i) in steps" :key="s.key" class="flex gap-3">
      <div class="flex flex-col items-center">
        <span
          :class="[
            'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border',
            s.danger
              ? 'border-[var(--danger-fg)] bg-[var(--danger-bg)] text-[var(--danger-fg)]'
              : s.done
                ? 'border-[var(--green-700)] bg-[var(--green-800)] text-[var(--on-green)]'
                : s.active
                  ? 'border-[var(--green-700)] bg-[var(--green-50)] text-[var(--green-800)]'
                  : 'border-[var(--line)] bg-[var(--white)] text-[var(--ink-soft)]'
          ]"
        >
          <AppIcon :name="s.icon" :size="14" />
        </span>
        <span
          v-if="i < steps.length - 1"
          :class="['my-1 w-px flex-1', s.done ? 'bg-[var(--green-700)]' : 'bg-[var(--line)]']"
          aria-hidden="true"
        />
      </div>
      <div class="pb-3">
        <p :class="[
          'text-[length:var(--text-sm)]',
          s.done ? 'font-semibold text-[var(--ink)]'
            : s.active ? 'font-semibold text-[var(--green-800)]'
            : s.danger ? 'font-semibold text-[var(--danger-fg)]'
            : 'text-[var(--ink-soft)]'
        ]">{{ s.label }}</p>
      </div>
    </li>
  </ol>
</template>