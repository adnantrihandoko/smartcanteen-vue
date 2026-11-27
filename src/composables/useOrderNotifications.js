import { watch } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useCatalogStore } from '../stores/catalog'
import { useGuestStore } from '../stores/guest'
import { useNotificationsStore } from '../stores/notifications'
import { useOrdersStore } from '../stores/orders'
import { formatRupiah } from '../utils/format'

export function useOrderNotifications() {
  const auth = useAuthStore()
  const catalog = useCatalogStore()
  const guest = useGuestStore()
  const notes = useNotificationsStore()
  const orders = useOrdersStore()

  const previous = new Map(orders.orders.map((o) => [o.id, { ...o }]))

  const isBuyer = (o) => o.isGuest
    ? o.guestToken === guest.guestToken
    : Boolean(auth.user?.email) && o.buyerEmail === auth.user.email
  const isSeller = (o) => auth.user?.role === 'penjual' && o.tenantEmail === auth.user.email
  const isCashier = () => auth.user?.role === 'kasir'

  function send(key, title, body, url) {
    notes.notify({ key, title, body, url, tag: key })
  }

  function buyerUrl(o) {
    if (o.isGuest) return `/lacak/${o.code}?t=${o.guestToken}`
    return `/pembeli/pesanan/${o.id}`
  }

  function onNew(o) {
    if (isSeller(o)) {
      send(
        `order-${o.id}-new-seller`,
        `Pesanan baru ${o.code}`,
        `${o.buyerName} · ${formatRupiah(o.total)}`,
        '/penjual/pesanan'
      )
    }
    if (isCashier()) {
      send(
        `order-${o.id}-new-cashier`,
        `Pesanan menunggu pembayaran ${o.code}`,
        `${o.tenantName} · ${formatRupiah(o.total)}`,
        '/kasir/verifikasi'
      )
    }
  }

  function onPayment(o, from) {
    if (o.paymentStatus === 'awaiting_verification' && from === 'pending') {
      if (isCashier()) {
        send(
          `order-${o.id}-awaiting-cashier`,
          `Pembayaran menunggu verifikasi ${o.code}`,
          `${o.buyerName} · ${formatRupiah(o.total)}`,
          '/kasir/verifikasi'
        )
      }
      if (isBuyer(o)) {
        send(
          `order-${o.id}-awaiting-buyer`,
          `Pembayaran tercatat ${o.code}`,
          'Menunggu verifikasi kasir.',
          buyerUrl(o)
        )
      }
    }

    if (o.paymentStatus === 'paid' && from !== 'paid') {
      if (isBuyer(o)) {
        send(
          `order-${o.id}-paid-buyer`,
          `Pembayaran dikonfirmasi ${o.code}`,
          `${formatRupiah(o.total)} telah lunas.`,
          buyerUrl(o)
        )
      }
      if (isSeller(o)) {
        send(
          `order-${o.id}-paid-seller`,
          `Pesanan ${o.code} sudah lunas`,
          'Pesanan siap diproses.',
          '/penjual/pesanan'
        )
      }
    }

    if (o.paymentStatus === 'failed' && isBuyer(o)) {
      send(
        `order-${o.id}-payment-failed`,
        `Pembayaran ditolak ${o.code}`,
        o.verificationNote || 'Hubungi kasir untuk informasi.',
        buyerUrl(o)
      )
    }
  }

  function onStatus(o, from) {
    if (!isBuyer(o)) return

    if (o.orderStatus === 'preparing' && from !== 'preparing') {
      send(`order-${o.id}-preparing`, `Pesanan ${o.code} sedang disiapkan`, o.tenantName, buyerUrl(o))
    }
    if (o.orderStatus === 'ready' && from !== 'ready') {
      const body = o.queueNumber ? `Nomor antrean ${o.queueNumber} · ${o.tenantName}` : o.tenantName
      send(`order-${o.id}-ready`, `Pesanan ${o.code} siap diambil`, body, buyerUrl(o))
    }
    if (o.orderStatus === 'completed' && from !== 'completed') {
      send(`order-${o.id}-completed`, `Pesanan ${o.code} selesai`, 'Terima kasih sudah memesan.', buyerUrl(o))
    }
    if (o.orderStatus === 'rejected' && from !== 'rejected') {
      send(`order-${o.id}-rejected`, `Pesanan ${o.code} ditolak tenant`, 'Silakan buat pesanan baru.', buyerUrl(o))
    }
    if (o.orderStatus === 'cancelled' && from !== 'cancelled') {
      send(`order-${o.id}-cancelled`, `Pesanan ${o.code} dibatalkan`, 'Pesanan tidak dilanjutkan.', buyerUrl(o))
    }
  }

  watch(
    () => orders.orders,
    (list) => {
      for (const o of list) {
        const before = previous.get(o.id)
        if (!before) {
          onNew(o)
        } else {
          if (before.paymentStatus !== o.paymentStatus) onPayment(o, before.paymentStatus)
          if (before.orderStatus !== o.orderStatus) onStatus(o, before.orderStatus)
        }
        previous.set(o.id, { ...o })
      }
      for (const id of [...previous.keys()]) {
        if (!list.some((o) => o.id === id)) previous.delete(id)
      }
    },
    { deep: true }
  )

  const ownedIds = new Set(
    auth.user?.role === 'penjual'
      ? catalog.productsForOwner(auth.user.email).map((p) => p.id)
      : []
  )
  const stockBefore = new Map(
    catalog.products.filter((p) => ownedIds.has(p.id)).map((p) => [p.id, p.stock])
  )

  watch(
    () => catalog.products,
    (list) => {
      if (auth.user?.role !== 'penjual') return
      for (const p of list) {
        if (!ownedIds.has(p.id)) continue
        const before = stockBefore.get(p.id)
        stockBefore.set(p.id, p.stock)
        if (before === undefined) continue
        if (p.stock <= p.minStock && before > p.minStock) {
          const title = p.stock <= 0 ? `Stok ${p.name} habis` : `Stok ${p.name} menipis`
          const kind = p.stock <= 0 ? 'empty' : 'low'
          send(`stock-${p.id}-${kind}-${new Date().toDateString()}`, title, `Sisa ${p.stock} · minimum ${p.minStock}`, '/penjual/stok')
        }
      }
    },
    { deep: true }
  )
}
