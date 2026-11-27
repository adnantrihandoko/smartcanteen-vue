<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useOrdersStore, ORDER_STATUS_META, PAYMENT_STATUS_META } from '../../stores/orders'
import { useGuestStore } from '../../stores/guest'
import { formatDateTime, formatRupiah } from '../../utils/format'
import PageHeader from '../../components/atoms/PageHeader.vue'
import CardSection from '../../components/atoms/CardSection.vue'
import BaseButton from '../../components/atoms/BaseButton.vue'
import StatusBadge from '../../components/atoms/StatusBadge.vue'
import AppIcon from '../../components/atoms/AppIcon.vue'
import OrderTimeline from '../../components/molecules/OrderTimeline.vue'

const route = useRoute()
const ordersStore = useOrdersStore()
const guest = useGuestStore()

const codeInput = ref(String(route.params.code ?? guest.lastOrderCode ?? '').toUpperCase())
const tokenInput = ref(String(route.query.t ?? ''))
const whatsappInput = ref('')
const error = ref('')
const searched = ref(Boolean(route.params.code && route.query.t))

const order = computed(() => {
  if (!searched.value) return null
  const secret = tokenInput.value || whatsappInput.value
  if (!codeInput.value || !secret) return null
  return ordersStore.findGuestOrder(codeInput.value, secret)
})

const menuPath = computed(() => {
  if (order.value?.isKiosk || guest.mode === 'kiosk') return '/kiosk/menu'
  return `/meja/${order.value?.tableCode ?? guest.tableCode ?? 'A1'}`
})
const guestToken = computed(() => order.value?.guestToken || tokenInput.value)
const copied = ref(false)

watch(
  () => [route.params.code, route.query.t],
  ([code, token]) => {
    if (code) codeInput.value = String(code).toUpperCase()
    if (token) tokenInput.value = String(token)
    if (code && token) searched.value = true
  }
)

function search() {
  searched.value = true
  error.value = order.value ? '' : 'Pesanan tidak ditemukan. Periksa kode pesanan dan token/WhatsApp Anda.'
}

async function copyTrackLink() {
  if (!order.value) return
  const url = `${window.location.origin}${window.location.pathname}#/lacak/${order.value.code}?t=${guestToken.value}`
  try {
    await navigator.clipboard.writeText(url)
  } catch {
    const el = document.createElement('textarea')
    el.value = url
    el.style.position = 'fixed'
    el.style.opacity = '0'
    document.body.appendChild(el)
    el.select()
    document.execCommand('copy')
    el.remove()
  }
  copied.value = true
  window.setTimeout(() => { copied.value = false }, 2000)
}

watch(
  order,
  (o) => { guest.locked = Boolean(o && o.orderStatus !== 'completed') },
  { immediate: true }
)

onBeforeUnmount(() => { guest.locked = false })
</script>

<template>
  <div class="flex min-w-0 w-full flex-col gap-[var(--space-5)]">
    <PageHeader title="Lacak Pesanan" description="Cek status pesanan Anda tanpa perlu login." />

    <template v-if="order">
      <CardSection :title="`Pesanan ${order.code}`" :subtitle="`Dibuat ${formatDateTime(order.createdAt)}`">
        <div class="flex flex-wrap items-center gap-2">
          <StatusBadge :tone="ORDER_STATUS_META[order.orderStatus]?.tone ?? 'neutral'">
            {{ ORDER_STATUS_META[order.orderStatus]?.label ?? order.orderStatus }}
          </StatusBadge>
          <StatusBadge :tone="PAYMENT_STATUS_META[order.paymentStatus]?.tone ?? 'neutral'">
            Pembayaran: {{ PAYMENT_STATUS_META[order.paymentStatus]?.label ?? order.paymentStatus }}
          </StatusBadge>
          <StatusBadge v-if="order.tableCode" tone="success">Meja {{ order.tableCode }}</StatusBadge>
        </div>
      </CardSection>

      <CardSection title="Progres pesanan"><OrderTimeline :order="order" /></CardSection>

      <CardSection title="Rincian">
        <dl class="details">
          <div><dt>Pembeli</dt><dd>{{ order.buyerName }}</dd></div>
          <div><dt>WhatsApp</dt><dd>+{{ order.whatsapp }}</dd></div>
          <div><dt>Tenant</dt><dd>{{ order.tenantName }}</dd></div>
          <div v-if="order.tableCode"><dt>Meja</dt><dd>{{ order.tableCode }}</dd></div>
          <div v-if="order.queueNumber"><dt>Antrean</dt><dd>{{ order.queueNumber }}</dd></div>
          <div><dt>Metode bayar</dt><dd>{{ order.paymentMethod === 'qris' ? 'QRIS' : 'Tunai' }}</dd></div>
        </dl>
        <ul class="summary-list mt-[var(--space-4)]">
          <li v-for="item in order.items" :key="item.productId">
            <span>{{ item.productName }}<small>{{ item.quantity }} × {{ formatRupiah(item.unitPrice) }}</small></span>
            <span class="price">{{ formatRupiah(item.subtotal) }}</span>
          </li>
        </ul>
        <dl class="totals"><div class="totals__grand"><dt>Total</dt><dd class="price">{{ formatRupiah(order.total) }}</dd></div></dl>
      </CardSection>

      <p v-if="guest.locked" class="notice">
        <AppIcon name="Clock3" :size="18" />
        <span>Pesanan masih diproses. Halaman ini terkunci sampai status pesanan Selesai.</span>
      </p>
      <p v-else class="notice">
        <AppIcon name="Info" :size="18" />
        <span>Status diperbarui otomatis saat penjual/kasir mengubah pesanan.</span>
      </p>

      <div v-if="!guest.locked" class="flex flex-wrap gap-2">
        <RouterLink :to="menuPath" class="btn btn--secondary btn--sm">Kembali ke menu</RouterLink>
        <button type="button" class="btn btn--ghost btn--sm" @click="copyTrackLink">
          <AppIcon :name="copied ? 'Check' : 'ClipboardList'" :size="16" />
          {{ copied ? 'Tautan tersalin' : 'Salin tautan lacak' }}
        </button>
      </div>
    </template>

    <template v-else>
      <p v-if="error" class="notice notice--danger" role="alert"><AppIcon name="AlertCircle" :size="18" /><span>{{ error }}</span></p>
      <CardSection title="Cari pesanan">
        <form class="flex flex-col gap-[var(--space-3)]" @submit.prevent="search">
          <div class="field">
            <label class="field__label" for="track-code">Kode pesanan</label>
            <input id="track-code" v-model="codeInput" class="input" placeholder="SC-0001" autocomplete="off" @input="error = ''" />
          </div>
          <div class="field">
            <label class="field__label" for="track-token">Token pesanan atau 4 digit terakhir WhatsApp</label>
            <input id="track-token" v-model="tokenInput" class="input" placeholder="Token atau 4 digit terakhir" autocomplete="off" @input="error = ''" />
          </div>
          <div class="field">
            <label class="field__label" for="track-wa">Nomor WhatsApp (opsional)</label>
            <input id="track-wa" v-model="whatsappInput" class="input" type="tel" inputmode="tel" placeholder="081234567890" autocomplete="tel" @input="error = ''" />
          </div>
          <BaseButton type="submit" block><AppIcon name="Search" :size="18" /> Cari pesanan</BaseButton>
        </form>
      </CardSection>
      <RouterLink :to="menuPath" class="btn btn--ghost btn--sm">Kembali ke menu</RouterLink>
    </template>
  </div>
</template>
