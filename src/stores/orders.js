import { defineStore } from 'pinia'
import { computed, reactive, ref, watch } from 'vue'
import { useCartStore } from './cart'
import { useCatalogStore } from './catalog'
import { useAuthStore } from './auth'
import { useGuestStore } from './guest'

const STORAGE_KEY = 'smartcanteen.orders.v2'
const CHANNEL_NAME = 'smartcanteen.orders'

const SEED = []

const ACTIVE_ORDER_STATUSES = ['new', 'preparing', 'ready']
const CLOSED_ORDER_STATUSES = ['completed', 'rejected', 'cancelled']
const ALLOWED_ORDER_STATUS = ['new', 'preparing', 'ready', 'completed', 'rejected', 'cancelled']
const ALLOWED_PAYMENT_STATUS = ['pending', 'awaiting_verification', 'paid', 'failed']
const PENDING_PAYMENT_STATUSES = ['pending', 'awaiting_verification']

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED))
      return SEED
    }
    return JSON.parse(raw)
  } catch {
    return SEED
  }
}

let _channel = null
if (typeof BroadcastChannel !== 'undefined') {
  _channel = new BroadcastChannel(CHANNEL_NAME)
}

function persist(newOrders) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newOrders))
    _channel?.postMessage({ type: 'sync' })
  } catch (e) {
    console.warn('[orders] persist failed', e)
  }
}

function uid() {
  return `ord_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

function nextQueueNumber(list) {
  const max = list.reduce((m, o) => {
    const n = parseInt(String(o.queueNumber ?? '').replace(/\D/g, ''), 10)
    return Number.isFinite(n) ? Math.max(m, n) : m
  }, 0)
  return `A${String(max + 1).padStart(3, '0')}`
}

function nextCode(list) {
  const max = list.reduce((m, o) => {
    const n = parseInt(String(o.code).replace(/\D/g, ''), 10)
    return Number.isFinite(n) ? Math.max(m, n) : m
  }, 0)
  return `SC-${String(max + 1).padStart(4, '0')}`
}

export const useOrdersStore = defineStore('orders', () => {
  const auth = useAuthStore()
  const guest = useGuestStore()
  const orders = ref(load())
  const errorMessage = ref('')

  const form = reactive({
    buyerName: '',
    whatsapp: '',
    note: '',
    paymentMethod: 'qris',
  })
  const errors = reactive({ buyerName: '', whatsapp: '', note: '', paymentMethod: '' })

  if (_channel) {
    _channel.onmessage = () => { orders.value = load() }
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY) orders.value = load()
    })
  }

  function clearErrors() {
    errors.buyerName = ''
    errors.whatsapp = ''
    errors.note = ''
    errors.paymentMethod = ''
    errorMessage.value = ''
  }

  function setField(key, value) {
    if (!(key in form)) return
    form[key] = value
    if (key in errors) errors[key] = ''
    errorMessage.value = ''
  }

  function resetForm() {
    form.buyerName = auth.user?.displayName ?? guest.guestName ?? ''
    form.whatsapp = auth.user ? '' : guest.guestWhatsapp ?? ''
    form.note = ''
    form.paymentMethod = 'qris'
    clearErrors()
  }

  function isOwned(o) {
    if (!o) return false
    if (o.isGuest) return o.guestToken === guest.guestToken
    return Boolean(auth.user?.email) && o.buyerEmail === auth.user.email
  }

  function validate() {
    clearErrors()
    const name = String(form.buyerName ?? '').trim()
    const wa = String(form.whatsapp ?? '').replace(/\D/g, '')

    if (!name) errors.buyerName = 'Nama pembeli wajib diisi.'
    else if (name.length < 2) errors.buyerName = 'Nama minimal 2 karakter.'
    else if (name.length > 50) errors.buyerName = 'Nama maksimal 50 karakter.'

    if (!wa) errors.whatsapp = 'Nomor WhatsApp wajib diisi.'
    else if (wa.length < 10 || wa.length > 15) errors.whatsapp = 'Nomor WhatsApp harus 10–15 digit angka.'

    if (String(form.note ?? '').length > 200) errors.note = 'Catatan maksimal 200 karakter.'
    if (!['qris', 'tunai'].includes(form.paymentMethod)) errors.paymentMethod = 'Pilih metode pembayaran.'

    return Object.fromEntries(Object.entries(errors).filter(([, v]) => Boolean(v)))
  }

  function review() { return validate() }

  watch(
    () => auth.user?.email,
    () => { resetForm() },
    { immediate: true }
  )

  function _applyStockDelta(productId, delta) {
    if (!delta) return false
    const catalog = useCatalogStore()
    const product = catalog.products.find((p) => p.id === productId)
    if (!product) {
      console.warn('[orders] product not found for stock delta:', productId)
      return false
    }
    const before = Number(product.stock) || 0
    const after = Math.max(0, before + delta)

    try {
      if (typeof catalog.setStock === 'function') {
        catalog.setStock(productId, after)
      } else if (typeof catalog.updateProduct === 'function') {
        catalog.updateProduct(productId, { stock: after })
      } else {
        product.stock = after
        catalog.products = [...catalog.products]
        if (typeof catalog.persist === 'function') catalog.persist()
      }
      console.info(`[orders] stock ${productId}: ${before} → ${after} (Δ ${delta})`)
      return true
    } catch (e) {
      console.error('[orders] stock delta failed', { productId, delta, error: e })
      return false
    }
  }

  function _deductStock(items) {
    let ok = true
    for (const it of items) {
      if (!_applyStockDelta(it.productId, -it.quantity)) ok = false
    }
    return ok
  }

  function _restoreStock(order) {
    if (!order || !order.stockReserved) return false
    let ok = true
    for (const it of order.items) {
      if (!_applyStockDelta(it.productId, +it.quantity)) ok = false
    }
    return ok
  }

  function createOrder(options = {}) {
    clearErrors()
    const isKiosk = options.mode === 'kiosk'
    const isGuest = options.guest === true || isKiosk
    const cart = useCartStore()
    if (!cart.entries?.length) {
      errorMessage.value = 'Keranjang kosong. Tambahkan produk sebelum checkout.'
      return { ok: false, errors: { cart: errorMessage.value } }
    }
    const errs = validate()
    if (Object.values(errs).some(Boolean)) return { ok: false, errors: errs }
    if (cart.canCheckout === false) {
      errorMessage.value = 'Beberapa item tidak valid. Perbaiki keranjang terlebih dahulu.'
      return { ok: false, errors: { cart: errorMessage.value } }
    }

    const tenant = cart.tenant ?? {}
    const tenantEmail = tenant.ownerEmail ?? 'penjual@smartcanteen.demo'
    const buyerName = String(form.buyerName).trim()
    const whatsapp = String(form.whatsapp).replace(/\D/g, '')
    if (isGuest) guest.setContact(buyerName, whatsapp)

    const items = cart.entries.map((e) => ({
      productId: e.productId,
      productName: e.product.name,
      unitPrice: e.product.price,
      quantity: e.quantity,
      subtotal: e.subtotal,
    }))

    const stockOk = _deductStock(items)

    const order = {
      id: uid(),
      code: nextCode(orders.value),
      buyerEmail: isGuest ? null : auth.user?.email ?? 'pembeli@smartcanteen.demo',
      buyerName,
      whatsapp,
      isGuest,
      isKiosk,
      queueNumber: isKiosk ? nextQueueNumber(orders.value) : null,
      guestToken: isGuest ? guest.guestToken : null,
      tenantId: tenant.id ?? '',
      tenantName: tenant.name ?? 'Kantin',
      tenantEmail,
      tableCode: isKiosk ? null : cart.tableCode || guest.tableCode || null,
      items,
      total: cart.total,
      note: String(form.note ?? '').trim(),
      paymentMethod: form.paymentMethod,
      orderStatus: 'new',
      paymentStatus: 'pending',
      stockReserved: stockOk,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }

    orders.value = [order, ...orders.value]
    persist(orders.value)
    if (isGuest) guest.rememberOrder(order.code, order.queueNumber || '')

    try { if (typeof cart.clear === 'function') cart.clear() } catch (e) { console.warn(e) }
    resetForm()
    return { ok: true, order }
  }

  function findOrder(id) {
    return orders.value.find((o) => o.id === id) ?? null
  }

  function findBuyerOrder(id) {
    const o = findOrder(id)
    return isOwned(o) ? o : null
  }

  function findGuestOrder(code, secret = '') {
    const normalized = String(code ?? '').trim().toUpperCase()
    const digits = String(secret ?? '').replace(/\D/g, '')
    return orders.value.find((o) => {
      if (!o.isGuest || o.code.toUpperCase() !== normalized) return false
      if (secret && o.guestToken === secret) return true
      return digits.length >= 4 && String(o.whatsapp).endsWith(digits)
    }) ?? null
  }

  function _patch(id, patch) {
    if (!findOrder(id)) return false
    orders.value = orders.value.map((o) =>
      o.id === id ? { ...o, ...patch, updatedAt: Date.now() } : o
    )
    persist(orders.value)
    return true
  }

  function updateOrderStatus(id, status) {
    if (!ALLOWED_ORDER_STATUS.includes(status)) return false
    const o = findOrder(id)
    if (!o) return false

    if (status === 'preparing') {
      if (o.orderStatus !== 'new') return false
      if (o.paymentStatus !== 'paid') {
        errorMessage.value = 'Pembayaran belum lunas. Tidak bisa memproses pesanan.'
        return false
      }
      return _patch(id, { orderStatus: 'preparing' })
    }

    if (status === 'ready') {
      if (o.orderStatus !== 'preparing') return false
      return _patch(id, { orderStatus: 'ready' })
    }

    if (status === 'completed') {
      if (o.orderStatus !== 'ready') return false
      if (o.paymentStatus !== 'paid') {
        errorMessage.value = 'Pesanan belum lunas. Tidak bisa diselesaikan.'
        return false
      }
      return _patch(id, { orderStatus: 'completed' })
    }

    if (status === 'rejected') {
      if (!['new', 'preparing'].includes(o.orderStatus)) return false
      if (o.paymentStatus === 'paid') {
        errorMessage.value = 'Pesanan sudah lunas. Ajukan refund sebelum menolak.'
        return false
      }
      _restoreStock(o)
      return _patch(id, { orderStatus: 'rejected', stockReserved: false })
    }

    return false
  }

  function updatePaymentStatus(id, status) {
    if (!ALLOWED_PAYMENT_STATUS.includes(status)) return false
    return _patch(id, { paymentStatus: status })
  }

  function buyerConfirmPayment(id) {
    const o = findBuyerOrder(id)
    if (!o) return false
    if (o.paymentMethod !== 'qris') return false
    if (o.paymentStatus !== 'pending') return false
    if (!ACTIVE_ORDER_STATUSES.includes(o.orderStatus)) return false
    return _patch(id, {
      paymentStatus: 'awaiting_verification',
      buyerConfirmedAt: Date.now(),
    })
  }

  function cancelOrder(id) {
    const o = findBuyerOrder(id)
    if (!o) return false
    if (!['new', 'preparing'].includes(o.orderStatus)) return false
    if (o.paymentStatus !== 'pending') return false

    _restoreStock(o)
    return _patch(id, {
      orderStatus: 'cancelled',
      paymentStatus: 'failed',
      cancelledAt: Date.now(),
      stockReserved: false,
    })
  }

  function verifyPayment(id, cashierEmail) {
    const o = findOrder(id)
    if (!o) return false
    if (!PENDING_PAYMENT_STATUSES.includes(o.paymentStatus)) return false
    if (!ACTIVE_ORDER_STATUSES.includes(o.orderStatus)) return false
    return _patch(id, {
      paymentStatus: 'paid',
      verifiedBy: cashierEmail ?? 'kasir@smartcanteen.demo',
      verifiedAt: Date.now(),
      verificationNote: '',
    })
  }

  function rejectPayment(id, cashierEmail, reason = '') {
    const o = findOrder(id)
    if (!o) return false
    if (!PENDING_PAYMENT_STATUSES.includes(o.paymentStatus)) return false
    if (!ACTIVE_ORDER_STATUSES.includes(o.orderStatus)) return false

    _restoreStock(o)
    return _patch(id, {
      paymentStatus: 'failed',
      verifiedBy: cashierEmail ?? 'kasir@smartcanteen.demo',
      verifiedAt: Date.now(),
      verificationNote: String(reason ?? '').trim(),
      stockReserved: false,
    })
  }

  const buyerOrders = computed(() => {
    const email = auth.user?.email
    return orders.value.filter((o) => {
      if (o.isGuest) return o.guestToken === guest.guestToken
      return Boolean(email) && o.buyerEmail === email
    })
  })
  const activeOrders = computed(() =>
    buyerOrders.value.filter((o) => ACTIVE_ORDER_STATUSES.includes(o.orderStatus))
  )
  const completedOrders = computed(() =>
    buyerOrders.value.filter((o) => CLOSED_ORDER_STATUSES.includes(o.orderStatus))
  )

  const ordersForSeller = (email) =>
    email ? orders.value.filter((o) => o.tenantEmail === email) : []

  const pendingPayments = computed(() =>
    orders.value.filter((o) =>
      PENDING_PAYMENT_STATUSES.includes(o.paymentStatus)
      && ACTIVE_ORDER_STATUSES.includes(o.orderStatus)
    )
  )

  return {
    orders, form, errors, errorMessage,
    setField, resetForm, review, createOrder,
    findOrder, findBuyerOrder, findGuestOrder,
    updateOrderStatus, updatePaymentStatus,
    buyerConfirmPayment, cancelOrder,
    verifyPayment, rejectPayment,
    buyerOrders, activeOrders, completedOrders, ordersForSeller, pendingPayments,
  }
})

export const ORDER_STATUS_META = {
  new: { label: 'Menunggu tenant', tone: 'warning' },
  preparing: { label: 'Sedang disiapkan', tone: 'info' },
  ready: { label: 'Siap diambil', tone: 'success' },
  completed: { label: 'Selesai', tone: 'success' },
  rejected: { label: 'Ditolak tenant', tone: 'danger' },
  cancelled: { label: 'Dibatalkan', tone: 'neutral' },
}

export const PAYMENT_STATUS_META = {
  pending: { label: 'Belum dibayar', tone: 'warning' },
  awaiting_verification: { label: 'Menunggu verifikasi', tone: 'info' },
  paid: { label: 'Lunas', tone: 'success' },
  failed: { label: 'Gagal / Ditolak', tone: 'danger' },
}