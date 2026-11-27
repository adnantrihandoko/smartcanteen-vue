import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { readStorage, writeStorage } from '../utils/format'
import { useCatalogStore } from './catalog'

const STORAGE_KEY = 'smartcanteen.cart.v1'
const TABLE_KEY = 'smartcanteen.cart.table.v1'
const validLines = (value) => {
  if (!Array.isArray(value)) return []
  const seen = new Set()
  return value.filter((line) => {
    const valid = typeof line?.productId === 'string' && Number.isInteger(line.quantity) && line.quantity > 0 && !seen.has(line.productId)
    if (valid) seen.add(line.productId)
    return valid
  })
}

export const useCartStore = defineStore('cart', () => {
  const catalog = useCatalogStore()
  const lines = ref(validLines(readStorage(STORAGE_KEY, [])))
  const isOpen = ref(false)
  const conflict = ref(null)
  const notice = ref(null)
  const tableCode = ref(readStorage(TABLE_KEY, '') || '')
  const quantities = computed(() => new Map(lines.value.map((line) => [line.productId, line.quantity])))
  const tenant = computed(() => {
    for (const line of lines.value) {
      const product = catalog.productById(line.productId)
      if (product) return catalog.tenantById(product.tenantId) ?? null
    }
    return null
  })
  const entries = computed(() => lines.value.map((line) => {
    const product = catalog.productById(line.productId)
    let issue = null
    if (!product) issue = 'unavailable'
    else if (tenant.value && product.tenantId !== tenant.value.id) issue = 'other_tenant'
    else if (!tenant.value?.isOpen) issue = 'tenant_closed'
    else if (product.stock <= 0) issue = 'sold_out'
    else if (line.quantity > product.stock) issue = 'exceeds_stock'
    return { ...line, product, issue, subtotal: product && !issue ? product.price * line.quantity : 0 }
  }))
  const itemCount = computed(() => lines.value.reduce((sum, line) => sum + line.quantity, 0))
  const validCount = computed(() => entries.value.filter((entry) => !entry.issue).reduce((sum, entry) => sum + entry.quantity, 0))
  const total = computed(() => entries.value.reduce((sum, entry) => sum + entry.subtotal, 0))
  const canCheckout = computed(() => entries.value.length > 0 && entries.value.every((entry) => !entry.issue))

  watch(lines, (value) => writeStorage(STORAGE_KEY, value), { deep: true })
  watch(tableCode, (value) => writeStorage(TABLE_KEY, value))

  function quantityOf(productId) { return quantities.value.get(productId) ?? 0 }
  function add(product) {
    const current = quantityOf(product.id)
    const seller = catalog.tenantById(product.tenantId)
    if (!seller?.isOpen || product.stock <= 0) return { ok: false, reason: 'unavailable' }
    if (tenant.value && tenant.value.id !== seller.id) {
      conflict.value = { product, currentTenant: tenant.value }
      return { ok: false, reason: 'tenant_conflict' }
    }
    if (current >= product.stock) return { ok: false, reason: 'exceeds_stock' }
    setQuantity(product.id, current + 1)
    if (current === 0) notice.value = { id: Date.now(), text: `${product.name} masuk keranjang` }
    return { ok: true }
  }
  function setQuantity(productId, quantity) {
    const product = catalog.productById(productId)
    if (!product) return
    const next = Math.max(0, Math.min(Math.floor(quantity), product.stock))
    if (next === 0) { remove(productId); return }
    const found = lines.value.some((line) => line.productId === productId)
    lines.value = found
      ? lines.value.map((line) => line.productId === productId ? { ...line, quantity: next } : line)
      : [...lines.value, { productId, quantity: next }]
  }
  function remove(productId) { lines.value = lines.value.filter((line) => line.productId !== productId) }
  function clear() { lines.value = []; }
  function open() { isOpen.value = true; notice.value = null }
  function close() { isOpen.value = false }
  function dismissConflict() { conflict.value = null }
  function replaceWithConflict() {
    const product = conflict.value?.product
    if (!product) return
    lines.value = [{ productId: product.id, quantity: 1 }]
    notice.value = { id: Date.now(), text: `Keranjang diganti: ${product.name}` }
    dismissConflict()
  }
  function dismissNotice() { notice.value = null }
  function setTable(code) { tableCode.value = String(code ?? '').trim().toUpperCase() }
  function clearTable() { tableCode.value = '' }
  function issueText(entry) {
    const messages = {
      unavailable: 'Produk tidak tersedia.', other_tenant: 'Produk berasal dari tenant berbeda.',
      tenant_closed: 'Tenant sedang tutup.', sold_out: 'Stok produk habis.',
      exceeds_stock: `Stok tersisa ${entry.product?.stock ?? 0}.`,
    }
    return messages[entry.issue] ?? ''
  }
  return { lines, entries, tenant, itemCount, validCount, total, canCheckout, isOpen, conflict, notice, tableCode,
    quantityOf, add, setQuantity, remove, clear, open, close, dismissConflict, replaceWithConflict, dismissNotice, setTable, clearTable, issueText }
})
