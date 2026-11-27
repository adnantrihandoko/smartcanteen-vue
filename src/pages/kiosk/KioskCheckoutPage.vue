<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../../stores/cart'
import { useGuestStore } from '../../stores/guest'
import { useOrdersStore } from '../../stores/orders'
import { formatRupiah } from '../../utils/format'
import AppIcon from '../../components/atoms/AppIcon.vue'
import BaseButton from '../../components/atoms/BaseButton.vue'
import CardSection from '../../components/atoms/CardSection.vue'
import FormField from '../../components/atoms/FormField.vue'

const cart = useCartStore()
const guest = useGuestStore()
const ordersStore = useOrdersStore()
const router = useRouter()

const showReview = ref(false)
const form = computed(() => ordersStore.form)
const paymentLabel = computed(() => form.value.paymentMethod === 'qris' ? 'QRIS' : 'Tunai di kasir')

watch(
  () => ordersStore.form,
  () => {
    ordersStore.setField('paymentMethod', 'tunai')
    if (guest.guestName) ordersStore.setField('buyerName', guest.guestName)
    if (guest.guestWhatsapp) ordersStore.setField('whatsapp', guest.guestWhatsapp)
  },
  { immediate: true }
)

function submitForm() {
  const errors = ordersStore.review()
  if (Object.values(errors).some(Boolean)) {
    document.querySelector('[aria-invalid="true"]')?.focus({ preventScroll: true })
    return
  }
  if (cart.canCheckout) showReview.value = true
}

function placeOrder() {
  const result = ordersStore.createOrder({ guest: true, mode: 'kiosk' })
  if (!result.ok) return
  showReview.value = false
  router.push(`/kiosk/selesai/${result.order.code}?t=${result.order.guestToken}`)
}
</script>

<template>
  <div class="flex min-w-0 flex-col gap-[var(--space-5)]">
    <h1 class="text-[length:var(--text-3xl)] font-extrabold">Pembayaran</h1>

    <template v-if="cart.entries.length">
      <CardSection title="Ringkasan pesanan" :subtitle="`${cart.itemCount} item`">
        <ul class="cart-list">
          <li v-for="entry in cart.entries" :key="entry.productId" class="flex items-center justify-between gap-[var(--space-3)] border-b border-[var(--line-soft)] py-[var(--space-2)]">
            <span class="min-w-0">{{ entry.product?.name }} <small class="text-[var(--ink-soft)]">{{ entry.quantity }} × {{ formatRupiah(entry.product?.price) }}</small></span>
            <strong>{{ formatRupiah(entry.subtotal) }}</strong>
          </li>
        </ul>
        <dl class="totals mt-[var(--space-3)]"><div class="totals__grand"><dt>Total</dt><dd class="price">{{ formatRupiah(cart.total) }}</dd></div></dl>
      </CardSection>

      <form class="flex flex-col gap-[var(--space-4)]" @submit.prevent="submitForm">
        <CardSection title="Data pemesan">
          <div class="stack">
            <FormField id="kiosk-nama" label="Nama" :error="ordersStore.errors.buyerName">
              <input id="kiosk-nama" class="input" autocomplete="name" maxlength="50" :value="form.buyerName" :aria-invalid="Boolean(ordersStore.errors.buyerName)" @input="ordersStore.setField('buyerName', $event.target.value)" />
            </FormField>
            <FormField id="kiosk-wa" label="Nomor WhatsApp" hint="Untuk menerima notifikasi pesanan" :error="ordersStore.errors.whatsapp">
              <input id="kiosk-wa" class="input" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" :value="form.whatsapp" :aria-invalid="Boolean(ordersStore.errors.whatsapp)" @input="ordersStore.setField('whatsapp', $event.target.value)" />
            </FormField>
          </div>
        </CardSection>

        <CardSection title="Metode pembayaran">
          <fieldset class="payment">
            <legend class="sr-only">Pilih metode pembayaran</legend>
            <label class="payment__option">
              <input type="radio" name="payment" value="qris" :checked="form.paymentMethod === 'qris'" @change="ordersStore.setField('paymentMethod', 'qris')" />
              <AppIcon name="QrCode" :size="22" /><span><strong>QRIS</strong><span>Bayar dengan aplikasi pembayaran</span></span>
            </label>
            <label class="payment__option">
              <input type="radio" name="payment" value="tunai" :checked="form.paymentMethod === 'tunai'" @change="ordersStore.setField('paymentMethod', 'tunai')" />
              <AppIcon name="Banknote" :size="22" /><span><strong>Tunai di kasir</strong><span>Bayar setelah pesanan dibuat</span></span>
            </label>
          </fieldset>
        </CardSection>

        <p class="notice">
          <AppIcon name="Info" :size="18" />
          <span v-if="form.paymentMethod === 'qris'">Setelah membayar, konfirmasi di halaman pesanan agar kasir dapat memverifikasi pembayaran.</span>
          <span v-else>Tunjukkan nomor antrean ke petugas kasir setelah pembayaran dibuat.</span>
        </p>
        <BaseButton type="submit" block :disabled="!cart.canCheckout">Tinjau pesanan</BaseButton>
      </form>
    </template>

    <div v-else class="card p-[var(--space-5)] text-center text-[var(--ink-soft)]">Keranjang masih kosong.</div>

    <div v-if="showReview" class="overlay overlay--center">
      <button class="overlay__backdrop" aria-label="Tutup ringkasan" @click="showReview = false"></button>
      <section class="modal" role="dialog" aria-modal="true" aria-labelledby="kiosk-review-title">
        <header class="sheet__head">
          <h2 id="kiosk-review-title">Konfirmasi pesanan</h2>
          <button class="icon-btn" aria-label="Tutup" @click="showReview = false"><AppIcon name="X" :size="22" /></button>
        </header>
        <div class="modal__body">
          <dl class="details">
            <div><dt>Nama</dt><dd>{{ form.buyerName }}</dd></div>
            <div><dt>WhatsApp</dt><dd>{{ form.whatsapp }}</dd></div>
            <div><dt>Pembayaran</dt><dd>{{ paymentLabel }}</dd></div>
          </dl>
          <dl class="totals mt-[var(--space-3)]"><div class="totals__grand"><dt>Total</dt><dd class="price">{{ formatRupiah(cart.total) }}</dd></div></dl>
          <BaseButton block @click="placeOrder">Buat pesanan</BaseButton>
          <BaseButton block variant="ghost" @click="showReview = false">Kembali</BaseButton>
        </div>
      </section>
    </div>
  </div>
</template>
