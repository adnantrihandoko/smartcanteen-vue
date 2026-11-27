<script setup>
import { computed } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useCartStore } from '../../stores/cart'
import { useGuestStore } from '../../stores/guest'
import { useOrdersStore, ORDER_STATUS_META, PAYMENT_STATUS_META } from '../../stores/orders'
import { formatRupiah } from '../../utils/format'
import AppIcon from '../../components/atoms/AppIcon.vue'
import StatusBadge from '../../components/atoms/StatusBadge.vue'

const route = useRoute()
const router = useRouter()
const cart = useCartStore()
const guest = useGuestStore()
const ordersStore = useOrdersStore()

const order = computed(() => {
  const code = String(route.params.code ?? '')
  const token = String(route.query.t ?? '')
  return code ? ordersStore.findGuestOrder(code, token) : null
})

function orderAgain() {
  cart.clear()
  guest.startKiosk()
  router.push('/kiosk/menu')
}
</script>

<template>
  <div class="flex min-w-0 flex-col gap-[var(--space-5)]">
    <template v-if="order">
      <section class="flex flex-col items-center gap-[var(--space-3)] rounded-[var(--radius-lg)] bg-[var(--green-800)] px-[var(--space-5)] py-[var(--space-7)] text-center text-[var(--on-green)]">
        <AppIcon name="CheckCircle2" :size="44" />
        <h1 class="text-[length:var(--text-2xl)] font-extrabold">Pesanan dibuat</h1>
        <p class="max-w-[46ch] text-[var(--on-green-soft)]">Tunjukkan nomor antrean ini ke petugas kasir, lalu ambil pesanan Anda saat siap.</p>
        <div class="rounded-[var(--radius-lg)] bg-[var(--white)] px-[var(--space-6)] py-[var(--space-4)] text-[var(--green-900)]">
          <p class="text-[length:var(--text-xs)] font-bold uppercase tracking-widest">Nomor antrean</p>
          <strong class="block text-[clamp(2.5rem,8vw,4rem)] leading-none">{{ order.queueNumber || order.code }}</strong>
        </div>
      </section>

      <div class="flex flex-wrap items-center gap-2">
        <StatusBadge :tone="ORDER_STATUS_META[order.orderStatus]?.tone ?? 'neutral'">
          {{ ORDER_STATUS_META[order.orderStatus]?.label ?? order.orderStatus }}
        </StatusBadge>
        <StatusBadge :tone="PAYMENT_STATUS_META[order.paymentStatus]?.tone ?? 'neutral'">
          Pembayaran: {{ PAYMENT_STATUS_META[order.paymentStatus]?.label ?? order.paymentStatus }}
        </StatusBadge>
      </div>

      <div class="card p-[var(--space-5)]">
        <p class="text-[length:var(--text-sm)] text-[var(--ink-soft)]">Total pembayaran</p>
        <strong class="text-[length:var(--text-2xl)]">{{ formatRupiah(order.total) }}</strong>
        <p class="mt-[var(--space-3)] text-[length:var(--text-sm)] text-[var(--ink-soft)]">{{ order.items.length }} menu · {{ order.tenantName }}</p>
      </div>

      <div class="flex flex-wrap gap-[var(--space-3)]">
        <button type="button" class="btn btn--primary min-h-[56px] px-[var(--space-6)] text-[length:var(--text-lg)]" @click="orderAgain">
          <AppIcon name="ArrowRight" :size="20" /> Pesan lagi
        </button>
        <RouterLink :to="`/lacak/${order.code}?t=${order.guestToken}`" class="btn btn--secondary min-h-[56px] px-[var(--space-6)] text-[length:var(--text-lg)]">
          <AppIcon name="ClipboardList" :size="20" /> Lacak status
        </RouterLink>
      </div>
    </template>

    <div v-else class="card p-[var(--space-5)] text-center">
      <p class="text-[var(--ink-soft)]">Pesanan tidak ditemukan.</p>
      <RouterLink to="/kiosk/menu" class="btn btn--secondary mt-[var(--space-4)]">Kembali ke menu</RouterLink>
    </div>
  </div>
</template>
