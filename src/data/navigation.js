export const roles = [
  {
    id: 'pembeli', label: 'Pembeli', audience: 'Mahasiswa', summary: 'Jelajahi menu, pilih tenant, dan pantau pesanan.', icon: 'ShoppingBag', home: '/pembeli/beranda',
    items: [
      { id: 'buyer-home', label: 'Beranda', shortLabel: 'Beranda', icon: 'House', to: '/pembeli/beranda' },
      { id: 'buyer-menu', label: 'Menu Kantin', shortLabel: 'Menu', icon: 'Utensils', to: '/pembeli/menu' },
      { id: 'buyer-tenants', label: 'Pilih Tenant', shortLabel: 'Tenant', icon: 'Store', to: '/pembeli/tenant' },
      { id: 'buyer-orders', label: 'Pesanan Saya', shortLabel: 'Pesanan', icon: 'ClipboardList', to: '/pembeli/pesanan' },
      { id: 'buyer-history', label: 'Riwayat Pesanan', shortLabel: 'Riwayat', icon: 'History', to: '/pembeli/riwayat' },
      { id: 'buyer-help', label: 'Bantuan', shortLabel: 'Bantuan', icon: 'CircleHelp', to: '/pembeli/bantuan' },
      { id: 'buyer-table', label: 'Pesan dari Meja', shortLabel: 'Meja', icon: 'QrCode', to: '/pembeli/meja' },
    ],
    subPages: [{ id: 'buyer-checkout', label: 'Checkout', shortLabel: 'Checkout', icon: 'ShoppingCart', to: '/pembeli/checkout' }],
  },
  {
    id: 'penjual', label: 'Penjual', audience: 'Tenant kantin', summary: 'Kelola pesanan masuk, menu, stok, dan laporan penjualan.', icon: 'Store', home: '/penjual/dashboard',
    items: [
      { id: 'seller-dashboard', label: 'Dashboard', shortLabel: 'Dashboard', icon: 'LayoutDashboard', to: '/penjual/dashboard' },
      { id: 'seller-orders', label: 'Manajemen Pesanan', shortLabel: 'Pesanan', icon: 'ClipboardList', to: '/penjual/pesanan' },
      { id: 'seller-menu', label: 'Manajemen Menu', shortLabel: 'Menu', icon: 'Utensils', to: '/penjual/menu' },
      { id: 'seller-stock', label: 'Manajemen Stok', shortLabel: 'Stok', icon: 'Package', to: '/penjual/stok' },
      { id: 'seller-reports', label: 'Laporan Penjualan', shortLabel: 'Laporan', icon: 'ChartNoAxesCombined', to: '/penjual/laporan' },
    ],
    subPages: [],
  },
  {
    id: 'kasir', label: 'Kasir', audience: 'Petugas kasir', summary: 'Periksa pesanan, verifikasi pembayaran, dan lihat transaksi.', icon: 'Wallet', home: '/kasir/dashboard',
    items: [
      { id: 'cashier-dashboard', label: 'Dashboard Kasir', shortLabel: 'Dashboard', icon: 'LayoutDashboard', to: '/kasir/dashboard' },
      { id: 'cashier-orders', label: 'Daftar Pesanan', shortLabel: 'Pesanan', icon: 'ClipboardList', to: '/kasir/pesanan' },
      { id: 'cashier-verify', label: 'Verifikasi Pembayaran', shortLabel: 'Verifikasi', icon: 'BadgeCheck', to: '/kasir/verifikasi' },
      { id: 'cashier-history', label: 'Riwayat Transaksi', shortLabel: 'Riwayat', icon: 'ReceiptText', to: '/kasir/riwayat' },
    ],
    subPages: [],
  },
]

export const routeMeta = {
  '/pembeli/beranda': ['pembeli', 'buyer-home'],
  '/pembeli/meja': ['pembeli', 'buyer-table'],
  '/pembeli/menu': ['pembeli', 'buyer-menu'],
  '/pembeli/tenant': ['pembeli', 'buyer-tenants'],
  '/pembeli/tenant/:slug': ['pembeli', 'buyer-tenants'],
  '/pembeli/pesanan': ['pembeli', 'buyer-orders'],
  '/pembeli/pesanan/:orderId': ['pembeli', 'buyer-orders'],
  '/pembeli/riwayat': ['pembeli', 'buyer-history'],
  '/pembeli/bantuan': ['pembeli', 'buyer-help'],
  '/pembeli/checkout': ['pembeli', 'buyer-checkout'],
  '/penjual/dashboard': ['penjual', 'seller-dashboard'],
  '/penjual/pesanan': ['penjual', 'seller-orders'],
  '/penjual/menu': ['penjual', 'seller-menu'],
  '/penjual/stok': ['penjual', 'seller-stock'],
  '/penjual/laporan': ['penjual', 'seller-reports'],
  '/kasir/dashboard': ['kasir', 'cashier-dashboard'],
  '/kasir/pesanan': ['kasir', 'cashier-orders'],
  '/kasir/verifikasi': ['kasir', 'cashier-verify'],
  '/kasir/riwayat': ['kasir', 'cashier-history'],
}
