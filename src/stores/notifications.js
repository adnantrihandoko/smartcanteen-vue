import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { readStorage, writeStorage } from '../utils/format'

const ENABLED_KEY = 'smartcanteen.notifications.enabled.v1'
const SEEN_KEY = 'smartcanteen.notifications.seen.v1'
const DAY = 24 * 60 * 60 * 1000

function supported() {
  return typeof window !== 'undefined' && 'Notification' in window
}

function loadSeen() {
  const seen = readStorage(SEEN_KEY, {})
  const now = Date.now()
  return Object.fromEntries(Object.entries(seen).filter(([, at]) => now - at < 7 * DAY))
}

export const useNotificationsStore = defineStore('notifications', () => {
  const permission = ref(supported() ? Notification.permission : 'unsupported')
  const enabled = ref(readStorage(ENABLED_KEY, true))
  const unread = ref(0)
  const items = ref([])
  let seen = loadSeen()

  const canNotify = computed(() => enabled.value && permission.value === 'granted')

  function toggle(value) {
    enabled.value = Boolean(value)
    writeStorage(ENABLED_KEY, enabled.value)
  }

  async function optIn() {
    if (!supported()) return 'unsupported'
    permission.value = await Notification.requestPermission()
    return permission.value
  }

  function acknowledge() {
    unread.value = 0
  }

  function clear() {
    items.value = []
    unread.value = 0
  }

  function notify(payload) {
    if (!payload?.key || seen[payload.key]) return

    seen = loadSeen()
    seen[payload.key] = Date.now()
    writeStorage(SEEN_KEY, seen)

    items.value = [{ ...payload, at: Date.now() }, ...items.value].slice(0, 20)
    unread.value += 1

    if (!canNotify.value || !supported()) return

    try {
      const notification = new Notification(payload.title, {
        body: payload.body,
        tag: payload.tag || payload.key,
      })
      notification.onclick = () => {
        window.focus()
        if (payload.url) window.location.hash = payload.url
        notification.close()
      }
    } catch {
      // Fallback in-app tetap aktif walau browser menolak notifikasi.
    }
  }

  return {
    permission, enabled, unread, items, canNotify,
    optIn, toggle, acknowledge, clear, notify,
  }
})
