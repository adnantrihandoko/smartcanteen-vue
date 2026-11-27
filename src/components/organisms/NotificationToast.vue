<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'
import { useNotificationsStore } from '../../stores/notifications'
import AppIcon from '../atoms/AppIcon.vue'

const notes = useNotificationsStore()
const current = ref(null)
let timer

watch(
  () => notes.items[0],
  (item) => {
    if (!item) return
    current.value = item
    window.clearTimeout(timer)
    timer = window.setTimeout(() => { current.value = null }, 5000)
  }
)

function open() {
  if (!current.value) return
  if (current.value.url) window.location.hash = current.value.url
  current.value = null
  notes.acknowledge()
}

onBeforeUnmount(() => window.clearTimeout(timer))
</script>

<template>
  <div v-if="current" class="notification-toast" role="status" @click="open">
    <span class="notification-toast__icon"><AppIcon name="Bell" :size="18" /></span>
    <span class="notification-toast__text">
      <strong>{{ current.title }}</strong>
      <span>{{ current.body }}</span>
    </span>
    <AppIcon name="ArrowRight" :size="16" />
  </div>
</template>
