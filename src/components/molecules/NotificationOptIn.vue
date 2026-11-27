<script setup>
import { computed } from 'vue'
import { useNotificationsStore } from '../../stores/notifications'
import AppIcon from '../atoms/AppIcon.vue'

const notes = useNotificationsStore()

const label = computed(() => {
  if (notes.permission === 'unsupported') return 'Notifikasi tidak didukung browser ini'
  if (notes.permission === 'denied') return 'Izin notifikasi ditolak — aktifkan di pengaturan browser'
  if (notes.permission !== 'granted') return 'Aktifkan notifikasi'
  return notes.enabled ? 'Matikan notifikasi' : 'Aktifkan notifikasi'
})

async function onClick() {
  if (notes.permission === 'unsupported') return
  if (notes.permission !== 'granted') {
    await notes.optIn()
    return
  }
  notes.toggle(!notes.enabled)
}
</script>

<template>
  <button
    type="button"
    class="icon-btn notification-btn"
    :aria-label="label"
    :title="label"
    :data-state="notes.permission"
    @click="onClick"
  >
    <AppIcon name="Bell" :size="20" />
    <span v-if="notes.unread" class="notification-btn__count">{{ notes.unread > 9 ? '9+' : notes.unread }}</span>
  </button>
</template>

<style scoped>
.notification-btn[data-state="denied"] { opacity: .5; }
</style>
