import { defineStore } from 'pinia'
import { ref } from 'vue'
import { readStorage, writeStorage } from '../utils/format'

const STORAGE_KEY = 'smartcanteen.guest.session.v1'

function token() {
  return `g_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}

export const useGuestStore = defineStore('guest', () => {
  const saved = readStorage(STORAGE_KEY, {}) || {}

  const tableCode = ref(saved.tableCode || '')
  const guestToken = ref(saved.guestToken || token())
  const guestName = ref(saved.guestName || '')
  const guestWhatsapp = ref(saved.guestWhatsapp || '')
  const lastOrderCode = ref(saved.lastOrderCode || '')
  const mode = ref(saved.mode || '')
  const queueNumber = ref(saved.queueNumber || '')
  const locked = ref(false)

  function persist() {
    writeStorage(STORAGE_KEY, {
      tableCode: tableCode.value,
      guestToken: guestToken.value,
      guestName: guestName.value,
      guestWhatsapp: guestWhatsapp.value,
      lastOrderCode: lastOrderCode.value,
      mode: mode.value,
      queueNumber: queueNumber.value,
    })
  }

  function startTable(code) {
    tableCode.value = String(code ?? '').trim().toUpperCase()
    persist()
  }

  function setContact(name, whatsapp) {
    guestName.value = String(name ?? '').trim()
    guestWhatsapp.value = String(whatsapp ?? '').replace(/\D/g, '')
    persist()
  }

  function rememberOrder(code, queue = '') {
    lastOrderCode.value = code
    if (queue) queueNumber.value = queue
    persist()
  }

  function startKiosk() {
    mode.value = 'kiosk'
    tableCode.value = ''
    persist()
  }

  function reset() {
    tableCode.value = ''
    guestName.value = ''
    guestWhatsapp.value = ''
    lastOrderCode.value = ''
    guestToken.value = token()
    persist()
  }

  return {
    tableCode, guestToken, guestName, guestWhatsapp, lastOrderCode, mode, queueNumber, locked,
    startTable, startKiosk, setContact, rememberOrder, reset,
  }
})
