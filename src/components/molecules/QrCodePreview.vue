<script setup>
import QrcodeVue from 'qrcode.vue'

const props = defineProps({
  value: { type: String, default: '' },
  size: { type: Number, default: 176 },
})
</script>

<template>
  <div
    class="qr-preview"
    :style="{ width: `${size}px`, height: `${size}px` }"
    role="img"
    :aria-label="`Kode QR: ${value}`"
  >
    <QrcodeVue :value="value" :size="size - 16" level="M" />
  </div>
</template>
