<script setup>
import { computed } from 'vue'
const props = defineProps({ product: { type: Object, required: true } })
const art = computed(() => {
  const name = props.product.name.toLowerCase()
  if (name.includes('nasi') || name.includes('geprek')) return { emoji: '🍛', background: 'linear-gradient(135deg,#f6d59d,#f8e9c8)' }
  if (name.includes('soto')) return { emoji: '🍲', background: 'linear-gradient(135deg,#eed7a5,#f9edcf)' }
  if (name.includes('mie')) return { emoji: '🍜', background: 'linear-gradient(135deg,#f4d49f,#f8ead2)' }
  if (name.includes('bakso')) return { emoji: '🥣', background: 'linear-gradient(135deg,#dfd3b5,#f5ead3)' }
  if (name.includes('teh') || name.includes('jeruk') || name.includes('kopi') || name.includes('jus') || name.includes('air mineral')) return { emoji: name.includes('kopi') ? '🧋' : name.includes('jus') ? '🥑' : name.includes('jeruk') ? '🍹' : '🧊', background: 'linear-gradient(135deg,#d5e8c9,#f1efd0)' }
  if (name.includes('pisang')) return { emoji: '🍌', background: 'linear-gradient(135deg,#f7df9f,#fbefce)' }
  if (name.includes('risoles') || name.includes('pangsit') || name.includes('cireng') || name.includes('tahu')) return { emoji: '🥟', background: 'linear-gradient(135deg,#edc99a,#f8e7c7)' }
  if (name.includes('kentang')) return { emoji: '🍟', background: 'linear-gradient(135deg,#f7d58b,#faedc4)' }
  if (name.includes('roti')) return { emoji: '🍞', background: 'linear-gradient(135deg,#d7ad7e,#f4dfc1)' }
  return { emoji: '🍽️', background: 'linear-gradient(135deg,#e4dec9,#f8f2e3)' }
})
</script>
<template>
  <div v-if="product.imageUrl" class="art"><img :src="product.imageUrl" :alt="product.name" /></div>
  <div v-else class="food-art" :style="{ background: art.background }" aria-hidden="true"><span>{{ art.emoji }}</span></div>
</template>
