<script setup>
import { watch } from 'vue'
import { useCartStore } from '../../stores/cart'
import AppIcon from '../atoms/AppIcon.vue'
const cart = useCartStore()
let timeoutId
watch(() => cart.notice?.id, (id) => {
  clearTimeout(timeoutId)
  if (id) timeoutId = setTimeout(() => cart.dismissNotice(), 3500)
})
</script>
<template>
  <div class="toast-region" role="status">
    <div v-if="cart.notice" class="toast"><AppIcon name="CheckCircle2" :size="20" /><span>{{ cart.notice.text }}</span><button type="button" @click="cart.open">Lihat keranjang</button></div>
  </div>
</template>
