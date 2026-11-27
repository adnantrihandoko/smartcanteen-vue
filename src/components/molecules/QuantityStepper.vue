<script setup>
import AppIcon from '../atoms/AppIcon.vue'
defineProps({ modelValue: { type: Number, required: true }, min: { type: Number, default: 0 }, max: { type: Number, default: 99 }, name: { type: String, default: 'jumlah' } })
const emit = defineEmits(['update:modelValue'])
</script>
<template>
  <div class="stepper" role="group" :aria-label="`Jumlah ${name}`">
    <button type="button" :disabled="modelValue <= min" :aria-label="`Kurangi ${name}`" @click="emit('update:modelValue', modelValue - 1)"><AppIcon name="Minus" :size="16" /></button>
    <output>{{ modelValue }}</output>
    <button type="button" :disabled="modelValue >= max" :aria-label="`Tambah ${name}`" @click="emit('update:modelValue', modelValue + 1)"><AppIcon name="Plus" :size="16" /></button>
  </div>
</template>
