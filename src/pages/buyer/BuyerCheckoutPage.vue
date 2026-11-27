<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter, useRoute, RouterLink } from 'vue-router'
import { useCartStore } from '../../stores/cart'
import { useGuestStore } from '../../stores/guest'
import { useOrdersStore } from '../../stores/orders'
import { formatRupiah } from '../../utils/format'
import PageHeader from '../../components/atoms/PageHeader.vue'
import CardSection from '../../components/atoms/CardSection.vue'
import EmptyState from '../../components/atoms/EmptyState.vue'
import FormField from '../../components/atoms/FormField.vue'
import BaseButton from '../../components/atoms/BaseButton.vue'
import StatusBadge from '../../components/atoms/StatusBadge.vue'
import CartLineItem from '../../components/molecules/CartLineItem.vue'
import AppIcon from '../../components/atoms/AppIcon.vue'
const props = defineProps({ guest: { type: Boolean, default: false } })
const cart = useCartStore()
const ordersStore = useOrdersStore()
const guestStore = useGuestStore()
const router = useRouter()
const route = useRoute()
const showReview = ref(false)
const form = computed(() => ordersStore.form)
const tableCode = computed(() => props.guest ? String(route.params.code ?? cart.tableCode ?? 'A1').toUpperCase() : cart.tableCode)
const menuPath = computed(() => props.guest ? `/meja/${tableCode.value}` : '/pembeli/menu')

watch(
  () => props.guest,
  (isGuest) => {
    if (!isGuest) return
    guestStore.startTable(tableCode.value)
    cart.setTable(tableCode.value)
    if (guestStore.guestName) ordersStore.setField('buyerName', guestStore.guestName)
    if (guestStore.guestWhatsapp) ordersStore.setField('whatsapp', guestStore.guestWhatsapp)
  },
  { immediate: true }
)
function submitForm() {
  const errors = ordersStore.review()

  // validate() mengembalikan object dengan 4 key tetap — harus cek VALUE-nya,
  // bukan jumlah key.
  const hasErrors = Object.values(errors).some(Boolean)

  if (hasErrors) {
    const firstInvalid = document.querySelector('[aria-invalid="true"]')
    firstInvalid?.focus({ preventScroll: true })
    firstInvalid?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    return
  }

  if (!cart.canCheckout) return
  showReview.value = true
}
function placeOrder() {
  const result = ordersStore.createOrder({ guest: props.guest })
  if (result.ok) {
    showReview.value = false
    if (props.guest) router.push(`/lacak/${result.order.code}?t=${result.order.guestToken}`)
    else router.push(`/pembeli/pesanan/${result.order.id}`)
  }
}
</script>
<template>
  <PageHeader title="Checkout" description="Periksa pesanan, isi data, lalu konfirmasi." />
  <p v-if="props.guest" class="notice">
    <AppIcon name="Info" :size="18" />
    <span>Anda memesan sebagai tamu dari <strong>Meja {{ tableCode }}</strong>. Tidak perlu login — cukup isi nama dan WhatsApp untuk melacak pesanan.</span>
  </p>
  <template v-if="cart.entries.length">
    <p v-if="ordersStore.errorMessage" class="notice notice--danger" role="alert"><AppIcon name="AlertCircle" :size="18" /><span>{{ ordersStore.errorMessage }}</span></p>
    <div class="checkout">
      <div class="checkout__summary">
        <CardSection title="Ringkasan pesanan" :subtitle="`${cart.itemCount} item`">
          <dl class="details">
            <div><dt>Nama tenant</dt><dd>{{ cart.tenant?.name ?? 'Tidak diketahui' }}</dd></div>
            <div v-if="cart.tableCode"><dt>Meja</dt><dd>{{ cart.tableCode }}</dd></div>
          </dl>
          <ul class="cart-list" aria-label="Daftar produk"><CartLineItem v-for="entry in cart.entries" :key="entry.productId" :entry="entry" /></ul>
          <dl class="totals"><div><dt>Subtotal ({{ cart.validCount }} item)</dt><dd class="price">{{ formatRupiah(cart.total) }}</dd></div><div class="totals__grand"><dt>Total pembayaran</dt><dd class="price">{{ formatRupiah(cart.total) }}</dd></div></dl>
        </CardSection>
      </div>
      <form class="checkout__form" novalidate @submit.prevent="submitForm">
        <CardSection title="Data pembeli">
          <div class="stack">
            <FormField id="nama-pembeli" label="Nama pembeli" :error="ordersStore.errors.buyerName"><input id="nama-pembeli" class="input" autocomplete="name" maxlength="50" :value="form.buyerName" :aria-invalid="Boolean(ordersStore.errors.buyerName)" @input="ordersStore.setField('buyerName', $event.target.value)" /></FormField>
            <FormField id="nomor-wa" label="Nomor WhatsApp" hint="081234567890" :error="ordersStore.errors.whatsapp"><input id="nomor-wa" class="input" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" :value="form.whatsapp" :aria-invalid="Boolean(ordersStore.errors.whatsapp)" @input="ordersStore.setField('whatsapp', $event.target.value)" /></FormField>
            <FormField id="catatan" label="Catatan pesanan (opsional)" :hint="`${form.note.length}/200 karakter`" :error="ordersStore.errors.note"><textarea id="catatan" class="input input--area" rows="3" maxlength="200" placeholder="Catatan untuk tenant" :value="form.note" :aria-invalid="Boolean(ordersStore.errors.note)" @input="ordersStore.setField('note', $event.target.value)"></textarea></FormField>
          </div>
        </CardSection>
        <CardSection title="Pembayaran">
          <fieldset class="payment"><legend class="sr-only">Pilih metode pembayaran</legend>
            <label class="payment__option"><input type="radio" name="payment" value="qris" :checked="form.paymentMethod === 'qris'" @change="ordersStore.setField('paymentMethod', 'qris')" /><AppIcon name="QrCode" :size="22" /><span><strong>QRIS</strong><span>Pembayaran digital</span></span></label>
            <label class="payment__option"><input type="radio" name="payment" value="tunai" :checked="form.paymentMethod === 'tunai'" @change="ordersStore.setField('paymentMethod', 'tunai')" /><AppIcon name="Banknote" :size="22" /><span><strong>Tunai</strong><span>Bayar langsung di kasir</span></span></label>
            <p v-if="ordersStore.errors.paymentMethod" class="field__error">{{ ordersStore.errors.paymentMethod }}</p>
          </fieldset>
        </CardSection>
        <p v-if="!cart.canCheckout" class="field__error" role="alert">Perbaiki item bertanda di ringkasan sebelum melanjutkan.</p>
        <BaseButton type="submit" block :disabled="!cart.canCheckout">Tinjau dan konfirmasi pesanan</BaseButton>
      </form>
    </div>
  </template>
  <div v-else class="card"><EmptyState icon="ShoppingCart" title="Keranjang kosong" description="Checkout memerlukan minimal satu produk."><RouterLink :to="menuPath" class="btn btn--primary">Lihat menu kantin</RouterLink></EmptyState></div>

  <div v-if="showReview" class="overlay overlay--center">
    <button class="overlay__backdrop" aria-label="Tutup ringkasan" @click="showReview = false"></button>
    <section class="modal" role="dialog" aria-modal="true" aria-labelledby="review-title">
      <header class="sheet__head"><div><h2 id="review-title">Konfirmasi pesanan</h2><p>Periksa data sebelum membuat pesanan.</p></div><button class="icon-btn" aria-label="Tutup" @click="showReview = false"><AppIcon name="X" :size="22" /></button></header>
      <div class="modal__body">
        <dl class="details"><div><dt>Nama pembeli</dt><dd>{{ form.buyerName }}</dd></div><div><dt>WhatsApp</dt><dd>{{ form.whatsapp }}</dd></div><div><dt>Tenant</dt><dd>{{ cart.tenant?.name }}</dd></div><div v-if="cart.tableCode"><dt>Meja</dt><dd>{{ cart.tableCode }}</dd></div><div><dt>Pembayaran</dt><dd>{{ form.paymentMethod === 'qris' ? 'QRIS' : 'Tunai' }}</dd></div><div><dt>Catatan</dt><dd>{{ form.note || 'Tidak ada' }}</dd></div></dl>
        <ul class="summary-list"><li v-for="entry in cart.entries" :key="entry.productId"><span>{{ entry.product.name }}<small>{{ entry.quantity }} × {{ formatRupiah(entry.product.price) }}</small></span><strong class="price">{{ formatRupiah(entry.subtotal) }}</strong></li></ul>
        <dl class="totals"><div class="totals__grand"><dt>Total pembayaran</dt><dd class="price">{{ formatRupiah(cart.total) }}</dd></div></dl>
        <BaseButton block @click="placeOrder">Konfirmasi pesanan</BaseButton>
        <BaseButton block variant="ghost" @click="showReview = false">Kembali periksa data</BaseButton>
      </div>
    </section>
  </div>
</template>
