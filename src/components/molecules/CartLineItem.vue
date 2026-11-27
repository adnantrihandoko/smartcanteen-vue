<script setup>
import { useCartStore } from '../../stores/cart'
import { formatRupiah } from '../../utils/format'
import ProductArtwork from './ProductArtwork.vue'
import QuantityStepper from './QuantityStepper.vue'
import AppIcon from '../atoms/AppIcon.vue'
import BaseButton from '../atoms/BaseButton.vue'
const props = defineProps({ entry: { type: Object, required: true } })
const cart = useCartStore()
const canAdjust = () => props.entry.product && (!props.entry.issue || props.entry.issue === 'exceeds_stock')
</script>
<template>
  <li class="cart-line" :data-issue="entry.issue || undefined">
    <span class="thumb thumb--lg"><ProductArtwork v-if="entry.product" :product="entry.product" /></span>
    <div class="cart-line__info">
      <strong>{{ entry.product?.name ?? 'Produk tidak dikenal' }}</strong>
      <span v-if="entry.product">{{ formatRupiah(entry.product.price) }} × {{ entry.quantity }} <b v-if="!entry.issue" class="price">= {{ formatRupiah(entry.subtotal) }}</b></span>
      <p v-if="entry.issue" class="cart-line__issue"><AppIcon name="AlertCircle" :size="15" /> {{ cart.issueText(entry) }}</p>
      <div class="cart-line__controls">
        <QuantityStepper v-if="canAdjust()" :model-value="entry.quantity" :max="entry.product.stock" :name="entry.product.name" @update:model-value="cart.setQuantity(entry.productId, $event)" />
        <BaseButton v-if="entry.issue === 'exceeds_stock'" variant="secondary" size="sm" @click="cart.setQuantity(entry.productId, entry.product.stock)">Jadikan {{ entry.product.stock }}</BaseButton>
        <button type="button" class="icon-btn icon-btn--danger" :aria-label="`Hapus ${entry.product?.name ?? 'produk'}`" @click="cart.remove(entry.productId)"><AppIcon name="Trash2" :size="18" /></button>
      </div>
    </div>
  </li>
</template>
