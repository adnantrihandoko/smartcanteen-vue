<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useNotificationsStore } from '../../stores/notifications'
import AppIcon from '../atoms/AppIcon.vue'

const notes = useNotificationsStore()
const open = ref(false)
const root = ref(null)

const state = computed(() => {
  if (notes.permission === 'unsupported') return 'unsupported'
  if (notes.permission === 'denied') return 'denied'
  if (notes.permission !== 'granted') return 'ask'
  return notes.enabled ? 'on' : 'off'
})

const statusLabel = computed(() => ({
  on: 'Aktif',
  off: 'Nonaktif',
  denied: 'Izin ditolak',
  unsupported: 'Tidak didukung',
  ask: 'Belum aktif',
})[state.value])

const statusTone = computed(() => ({
  on: 'success',
  off: 'neutral',
  denied: 'danger',
  unsupported: 'neutral',
  ask: 'warning',
})[state.value])

const buttonLabel = computed(() => {
  if (state.value === 'on') return `Notifikasi aktif, ${notes.unread} belum dibaca`
  if (state.value === 'off') return 'Notifikasi nonaktif'
  if (state.value === 'denied') return 'Izin notifikasi ditolak, buka pengaturan browser'
  return 'Aktifkan notifikasi'
})

function timeLabel(at) {
  if (!at) return ''
  return new Date(at).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
}

async function optIn() {
  if (notes.permission === 'unsupported') return
  await notes.optIn()
}

function onDocumentClick(event) {
  if (open.value && root.value && !root.value.contains(event.target)) open.value = false
}

function onKey(event) {
  if (event.key === 'Escape') open.value = false
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick)
  document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick)
  document.removeEventListener('keydown', onKey)
})

function openItem(item) {
  if (item.url) window.location.hash = item.url
  notes.acknowledge()
  open.value = false
}
</script>

<template>
  <div ref="root" class="notification-center">
    <button
      type="button"
      class="icon-btn notification-btn"
      :aria-label="buttonLabel"
      :title="buttonLabel"
      :aria-expanded="open"
      :data-state="state"
      @click="open = !open"
    >
      <AppIcon :name="state === 'on' ? 'Bell' : 'BellOff'" :size="20" />
      <span v-if="state === 'on'" class="notification-btn__dot" aria-hidden="true" />
      <span v-if="notes.unread" class="notification-btn__count">{{ notes.unread > 9 ? '9+' : notes.unread }}</span>
    </button>

    <div v-if="open" class="notification-panel" role="dialog" aria-label="Riwayat notifikasi">
      <header class="notification-panel__head">
        <strong>Notifikasi</strong>
        <span class="badge" :class="`badge--${statusTone}`">{{ statusLabel }}</span>
      </header>

      <div class="notification-panel__body">
        <template v-if="state !== 'on' && state !== 'off'">
          <p class="text-[length:var(--text-sm)] text-[var(--ink-soft)]">
            <template v-if="state === 'denied'">
              Izin notifikasi ditolak. Aktifkan kembali lewat pengaturan browser.
            </template>
            <template v-else-if="state === 'unsupported'">
              Browser ini tidak mendukung notifikasi.
            </template>
            <template v-else>
              Aktifkan notifikasi untuk menerima info pesanan.
            </template>
          </p>
          <button v-if="state === 'ask'" type="button" class="btn btn--primary btn--block" @click="optIn">
            Aktifkan notifikasi
          </button>
        </template>

        <template v-else>
          <button
            type="button"
            class="notification-switch"
            role="switch"
            :aria-checked="notes.enabled"
            @click="notes.toggle(!notes.enabled)"
          >
            <span>Terima notifikasi</span>
            <span class="notification-switch__track" :class="{ 'is-on': notes.enabled }">
              <span class="notification-switch__thumb" />
            </span>
          </button>
        </template>

        <div v-if="notes.items.length" class="notification-list">
          <button
            v-for="item in notes.items"
            :key="item.key"
            type="button"
            class="notification-item"
            @click="openItem(item)"
          >
            <span class="notification-item__icon"><AppIcon name="Bell" :size="16" /></span>
            <span class="notification-item__text">
              <strong>{{ item.title }}</strong>
              <span>{{ item.body }}</span>
              <small>{{ timeLabel(item.at) }}</small>
            </span>
          </button>
        </div>
        <p v-else class="py-[var(--space-4)] text-center text-[length:var(--text-sm)] text-[var(--ink-soft)]">
          Belum ada notifikasi.
        </p>
      </div>

      <footer v-if="notes.items.length" class="notification-panel__foot">
        <button type="button" class="link-btn" @click="notes.acknowledge()">Tandai dibaca</button>
        <button type="button" class="link-btn" @click="notes.clear()">Hapus riwayat</button>
      </footer>
    </div>
  </div>
</template>
