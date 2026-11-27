<script setup>
import { computed, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useCartStore } from '../../stores/cart'
import PageHeader from '../../components/atoms/PageHeader.vue'
import CardSection from '../../components/atoms/CardSection.vue'
import BaseButton from '../../components/atoms/BaseButton.vue'
import AppIcon from '../../components/atoms/AppIcon.vue'
import QrCodePreview from '../../components/molecules/QrCodePreview.vue'
import ConfirmDialog from '../../components/molecules/ConfirmDialog.vue'

const cart = useCartStore()
const router = useRouter()

const presets = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
const draft = ref(cart.tableCode || 'A1')
const error = ref('')
const changing = ref(false)
const pendingCode = ref('')

const qrValue = computed(() => {
  const code = String(draft.value || 'A1').trim().toUpperCase()
  return `${window.location.origin}${window.location.pathname}#/meja/${code}`
})

function openGuestPage() {
  const code = String(draft.value || 'A1').trim().toUpperCase()
  router.push(`/meja/${code}`)
}

function choose(code) {
  draft.value = code
  error.value = ''
}

function apply(code) {
  cart.setTable(code)
  cart.dismissNotice()
  cart.notice = { id: Date.now(), text: `Meja ${code} dipilih` }
  router.push('/pembeli/menu')
}

function submit() {
  const code = String(draft.value ?? '').trim().toUpperCase()
  if (!/^[A-Z0-9]{2,8}$/.test(code)) {
    error.value = 'Kode meja harus 2–8 karakter huruf atau angka.'
    return
  }
  error.value = ''
  if (cart.tableCode && cart.tableCode !== code && cart.itemCount) {
    pendingCode.value = code
    changing.value = true
    return
  }
  apply(code)
}

function confirmChange() {
  const code = pendingCode.value
  changing.value = false
  pendingCode.value = ''
  if (code) {
    cart.clear()
    apply(code)
  }
}

function clearTable() {
  cart.clearTable()
  cart.dismissNotice()
  cart.notice = { id: Date.now(), text: 'Meja dihapus dari pesanan' }
}
</script>

<template>
  <div class="flex min-w-0 w-full flex-col gap-[var(--space-5)]">
    <PageHeader title="Pesan dari Meja" description="Gunakan kode QR di meja kantin agar pesanan tercatat dengan nomor meja.">
      <template #action>
        <RouterLink to="/pembeli/menu" class="btn btn--ghost btn--sm">Lihat menu</RouterLink>
      </template>
    </PageHeader>

    <div class="grid grid--split">
      <CardSection title="Kode QR meja" :subtitle="draft ? `Meja ${draft}` : 'Belum ada kode'">
        <div class="flex min-w-0 flex-col items-center gap-[var(--space-3)]">
          <QrCodePreview :value="qrValue" :size="176" />
          <p class="text-center text-[length:var(--text-sm)] font-bold text-[var(--ink)]">
            MEJA {{ draft || '—' }}
          </p>
          <p class="max-w-[36ch] text-center text-[length:var(--text-xs)] text-[var(--ink-soft)]">
            QR ini berisi tautan halaman pemesanan meja. Tunjukkan ke pembeli atau buka di HP pembeli.
          </p>
          <BaseButton variant="secondary" size="sm" @click="openGuestPage">
            <AppIcon name="ArrowUpRight" :size="16" /> Buka halaman menu tamu
          </BaseButton>
        </div>
      </CardSection>

      <CardSection title="Masukkan kode meja">
        <form class="flex min-w-0 flex-col gap-[var(--space-3)]" @submit.prevent="submit">
          <div class="field">
            <label class="field__label" for="table-code">Kode meja</label>
            <input
              id="table-code"
              v-model="draft"
              class="input"
              maxlength="8"
              placeholder="A1"
              autocomplete="off"
              @input="error = ''"
            />
            <p v-if="error" class="field__error">{{ error }}</p>
          </div>

          <div class="field">
            <span class="field__label">Pilih cepat</span>
            <div class="chips">
              <button
                v-for="code in presets"
                :key="code"
                type="button"
                class="chip"
                :aria-pressed="draft === code"
                @click="choose(code)"
              >
                {{ code }}
              </button>
            </div>
          </div>

          <BaseButton type="submit" block>
            <AppIcon name="QrCode" :size="18" /> Simpan meja dan lihat menu
          </BaseButton>
        </form>
      </CardSection>
    </div>

    <CardSection v-if="cart.tableCode" title="Meja aktif">
      <div class="flex flex-wrap items-center justify-between gap-[var(--space-3)]">
        <p class="min-w-0 text-[length:var(--text-sm)] text-[var(--ink-soft)]">
          <strong class="text-[var(--ink)]">Meja {{ cart.tableCode }}</strong> akan dicatat di pesanan Anda.
        </p>
        <div class="flex flex-wrap gap-2">
          <BaseButton variant="secondary" size="sm" @click="router.push('/pembeli/menu')">Lanjut pesan</BaseButton>
          <BaseButton variant="ghost" size="sm" @click="clearTable">Hapus meja</BaseButton>
        </div>
      </div>
    </CardSection>


    <ConfirmDialog
      :open="changing"
      title="Ganti meja"
      message="Keranjang berisi item dari meja sebelumnya. Keranjang akan dikosongkan saat meja diganti. Lanjutkan?"
      confirm-label="Ganti meja"
      variant="danger"
      @confirm="confirmChange"
      @cancel="changing = false"
    />
  </div>
</template>
