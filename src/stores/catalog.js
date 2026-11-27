import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { products as sampleProducts, tenants as sampleTenants } from '../data/catalog'

const PRODUCTS_KEY = 'smartcanteen.catalog.products.v1'
const CHANNEL_NAME = 'smartcanteen.catalog'

function normalizeSeed(p) {
  return { active: true, minStock: 5, ...p }
}

function uidProduct(list) {
  const max = list.reduce((m, p) => {
    const n = parseInt(String(p.id).replace(/^pr-?/, ''), 10)
    return Number.isFinite(n) ? Math.max(m, n) : m
  }, 0)
  return `pr-${String(max + 1).padStart(2, '0')}`
}

function loadProducts() {
  try {
    const raw = localStorage.getItem(PRODUCTS_KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* fallthrough */ }
  return sampleProducts.map(normalizeSeed)
}

export const useCatalogStore = defineStore('catalog', () => {
  const status = ref('ready')
  const isSample = ref(true)
  const products = ref(loadProducts())
  const tenants = ref(sampleTenants.map((t) => ({ ...t })))

  let channel = null
  if (typeof BroadcastChannel !== 'undefined') {
    channel = new BroadcastChannel(CHANNEL_NAME)
    channel.onmessage = () => { products.value = loadProducts() }
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (e) => {
      if (e.key === PRODUCTS_KEY) products.value = loadProducts()
    })
  }

  function persist() {
    try {
      localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products.value))
      channel?.postMessage({ type: 'sync' })
    } catch (e) {
      console.warn('[catalog] persist failed', e)
    }
  }

  const tenantMap = computed(() => new Map(tenants.value.map((t) => [t.id, t])))
  const productMap = computed(() => new Map(products.value.map((p) => [p.id, p])))

  const tenantById = (id) => tenantMap.value.get(id)
  const tenantBySlug = (slug) => tenants.value.find((t) => t.slug === slug)
  const productById = (id) => productMap.value.get(id)

  const tenantsForOwner = (email) =>
    !email ? [] : tenants.value.filter((t) => t.ownerEmail === email)

  const primaryTenantForOwner = (email) => tenantsForOwner(email)[0] ?? null

  const productsForOwner = (email) => {
    if (!email) return []
    const owned = new Set(tenantsForOwner(email).map((t) => t.id))
    return products.value.filter((p) => owned.has(p.tenantId))
  }

  const popularProducts = computed(() =>
    products.value
      .filter((p) => p.active !== false && tenantMap.value.get(p.tenantId)?.isOpen && p.stock > 0)
      .sort((a, b) => b.soldCount - a.soldCount)
      .slice(0, 4)
  )

  const productsByTenant = (tenantId, { includeInactive = false } = {}) =>
    products.value.filter(
      (p) => p.tenantId === tenantId && (includeInactive || p.active !== false)
    )

  const getStatus = (stock, minStock = 5) =>
    stock <= 0 ? 'habis' : stock <= minStock ? 'menipis' : 'tersedia'

  function searchProducts({ query = '', category = 'semua', tenantId = 'semua', sort = 'populer' } = {}) {
    const terms = query.toLocaleLowerCase('id-ID').split(/\s+/).filter(Boolean)
    const filtered = products.value.filter((product) => {
      if (product.active === false) return false
      if (category !== 'semua' && product.category !== category) return false
      if (tenantId !== 'semua' && product.tenantId !== tenantId) return false
      const tenantName = tenantById(product.tenantId)?.name ?? ''
      const searchable = `${product.name} ${product.description} ${tenantName}`.toLocaleLowerCase('id-ID')
      return terms.every((term) => searchable.includes(term))
    })
    return filtered.sort((a, b) => {
      if (sort === 'harga-naik') return a.price - b.price || a.name.localeCompare(b.name, 'id')
      if (sort === 'harga-turun') return b.price - a.price || a.name.localeCompare(b.name, 'id')
      return b.soldCount - a.soldCount
    })
  }

  function addProduct(payload) {
    const row = {
      id: uidProduct(products.value),
      tenantId: payload.tenantId,
      name: String(payload.name ?? '').trim(),
      price: Number(payload.price) || 0,
      category: payload.category,
      stock: Math.max(0, Math.floor(Number(payload.stock) || 0)),
      minStock: Math.max(0, Math.floor(Number(payload.minStock) || 0)),
      soldCount: 0,
      imageUrl: null,
      description: String(payload.description ?? '').trim(),
      active: payload.active !== false,
    }
    products.value = [row, ...products.value]
    persist()
    return row
  }

  function updateProduct(id, patch) {
    products.value = products.value.map((p) => {
      if (p.id !== id) return p
      return {
        ...p,
        ...patch,
        price: patch.price != null ? Number(patch.price) : p.price,
        stock: patch.stock != null ? Math.max(0, Math.floor(Number(patch.stock) || 0)) : p.stock,
        minStock: patch.minStock != null ? Math.max(0, Math.floor(Number(patch.minStock) || 0)) : p.minStock,
      }
    })
    persist()
  }

  function removeProduct(id) {
    products.value = products.value.filter((p) => p.id !== id)
    persist()
  }

  function toggleProductActive(id) {
    const p = productById(id)
    if (p) updateProduct(id, { active: !p.active })
  }

  function setStock(id, stock) {
    updateProduct(id, { stock: Math.max(0, Math.floor(Number(stock) || 0)) })
  }

  function reload() { status.value = 'ready' }

  return {
    status, isSample, products, tenants,
    tenantById, tenantBySlug, productById,
    popularProducts, productsByTenant, getStatus, searchProducts, reload,
    tenantsForOwner, primaryTenantForOwner, productsForOwner,
    addProduct, updateProduct, removeProduct, toggleProductActive, setStock,
    persist,
  }
})