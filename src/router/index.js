import { defineComponent, h } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import DashboardLayout from '../layouts/DashboardLayout.vue'
import GuestLayout from '../layouts/GuestLayout.vue'
import KioskLayout from '../layouts/KioskLayout.vue'
import BuyerHomePage from '../pages/buyer/BuyerHomePage.vue'
import BuyerTablePage from '../pages/buyer/BuyerTablePage.vue'
import BuyerMenuPage from '../pages/buyer/BuyerMenuPage.vue'
import BuyerTenantPage from '../pages/buyer/BuyerTenantPage.vue'
import BuyerOrdersPage from '../pages/buyer/BuyerOrdersPage.vue'
import BuyerHistoryPage from '../pages/buyer/BuyerHistoryPage.vue'
import BuyerHelpPage from '../pages/buyer/BuyerHelpPage.vue'
import BuyerCheckoutPage from '../pages/buyer/BuyerCheckoutPage.vue'
import SellerDashboardPage from '../pages/seller/SellerDashboardPage.vue'
import SellerOrdersPage from '../pages/seller/SellerOrdersPage.vue'
import SellerMenuPage from '../pages/seller/SellerMenuPage.vue'
import SellerStockPage from '../pages/seller/SellerStockPage.vue'
import SellerReportsPage from '../pages/seller/SellerReportsPage.vue'
import CashierDashboardPage from '../pages/cashier/CashierDashboardPage.vue'
import CashierOrdersPage from '../pages/cashier/CashierOrdersPage.vue'
import CashierVerifyPage from '../pages/cashier/CashierVerifyPage.vue'
import CashierHistoryPage from '../pages/cashier/CashierHistoryPage.vue'
import LoginPage from '../pages/auth/LoginPage.vue'
import OrderTrackingPage from '../pages/guest/OrderTrackingPage.vue'
import KioskHomePage from '../pages/kiosk/KioskHomePage.vue'
import KioskMenuPage from '../pages/kiosk/KioskMenuPage.vue'
import KioskCheckoutPage from '../pages/kiosk/KioskCheckoutPage.vue'
import KioskDonePage from '../pages/kiosk/KioskDonePage.vue'

import { useAuthStore } from '../stores/auth'
import { useGuestStore } from '../stores/guest'

const withShell = (Page) => defineComponent({
  name: `${Page.name || 'Page'}WithShell`,
  setup() { return () => h(DashboardLayout, null, { default: () => h(Page) }) },
})

const withGuest = (Page, props = {}) => defineComponent({
  name: `Guest${Page.name || 'Page'}`,
  setup() { return () => h(GuestLayout, { guest: true }, { default: () => h(Page, props) }) },
})

const withKiosk = (Page) => defineComponent({
  name: `Kiosk${Page.name || 'Page'}`,
  setup() { return () => h(KioskLayout, null, { default: () => h(Page) }) },
})

const routes = [
  { path: '/', name: 'login', component: LoginPage, meta: {public: true}, },
  { path: '/meja/:code', name: 'guest-menu', component: withGuest(BuyerMenuPage), meta: { guest: true } },
  { path: '/meja/:code/tenant/:slug?', name: 'guest-tenants', component: withGuest(BuyerTenantPage), meta: { guest: true } },
  { path: '/meja/:code/checkout', name: 'guest-checkout', component: withGuest(BuyerCheckoutPage, { guest: true }), meta: { guest: true } },
  { path: '/lacak/:code?', name: 'guest-track', component: withGuest(OrderTrackingPage), meta: { guest: true } },
  { path: '/kiosk', name: 'kiosk-home', component: withKiosk(KioskHomePage), meta: { kiosk: true } },
  { path: '/kiosk/menu', name: 'kiosk-menu', component: withKiosk(KioskMenuPage), meta: { kiosk: true } },
  { path: '/kiosk/checkout', name: 'kiosk-checkout', component: withKiosk(KioskCheckoutPage), meta: { kiosk: true } },
  { path: '/kiosk/selesai/:code?', name: 'kiosk-done', component: withKiosk(KioskDonePage), meta: { kiosk: true } },
  { path: '/pembeli', redirect: '/pembeli/beranda' },
  { path: '/pembeli/beranda', name: 'buyer-home', component: withShell(BuyerHomePage), meta: { role: 'pembeli', nav: 'buyer-home' } },
  { path: '/pembeli/meja', name: 'buyer-table', component: withShell(BuyerTablePage), meta: { role: 'pembeli', nav: 'buyer-table' } },
  { path: '/pembeli/menu', name: 'buyer-menu', component: withShell(BuyerMenuPage), meta: { role: 'pembeli', nav: 'buyer-menu' } },
  { path: '/pembeli/tenant/:slug?', name: 'buyer-tenants', component: withShell(BuyerTenantPage), meta: { role: 'pembeli', nav: 'buyer-tenants' } },
  { path: '/pembeli/pesanan/:orderId?', name: 'buyer-orders', component: withShell(BuyerOrdersPage), meta: { role: 'pembeli', nav: 'buyer-orders' } },
  { path: '/pembeli/riwayat', name: 'buyer-history', component: withShell(BuyerHistoryPage), meta: { role: 'pembeli', nav: 'buyer-history' } },
  { path: '/pembeli/bantuan', name: 'buyer-help', component: withShell(BuyerHelpPage), meta: { role: 'pembeli', nav: 'buyer-help' } },
  { path: '/pembeli/checkout', name: 'buyer-checkout', component: withShell(BuyerCheckoutPage), meta: { role: 'pembeli', nav: 'buyer-checkout' } },
  { path: '/penjual', redirect: '/penjual/dashboard' },
  { path: '/penjual/dashboard', name: 'seller-dashboard', component: withShell(SellerDashboardPage), meta: { role: 'penjual', nav: 'seller-dashboard' } },
  { path: '/penjual/pesanan', name: 'seller-orders', component: withShell(SellerOrdersPage), meta: { role: 'penjual', nav: 'seller-orders' } },
  { path: '/penjual/menu', name: 'seller-menu', component: withShell(SellerMenuPage), meta: { role: 'penjual', nav: 'seller-menu' } },
  { path: '/penjual/stok', name: 'seller-stock', component: withShell(SellerStockPage), meta: { role: 'penjual', nav: 'seller-stock' } },
  { path: '/penjual/laporan', name: 'seller-reports', component: withShell(SellerReportsPage), meta: { role: 'penjual', nav: 'seller-reports' } },
  { path: '/kasir', redirect: '/kasir/dashboard' },
  { path: '/kasir/dashboard', name: 'cashier-dashboard', component: withShell(CashierDashboardPage), meta: { role: 'kasir', nav: 'cashier-dashboard' } },
  { path: '/kasir/pesanan', name: 'cashier-orders', component: withShell(CashierOrdersPage), meta: { role: 'kasir', nav: 'cashier-orders' } },
  { path: '/kasir/verifikasi', name: 'cashier-verify', component: withShell(CashierVerifyPage), meta: { role: 'kasir', nav: 'cashier-verify' } },
  { path: '/kasir/riwayat', name: 'cashier-history', component: withShell(CashierHistoryPage), meta: { role: 'kasir', nav: 'cashier-history' } },
  { path: '/:pathMatch(.*)*', redirect: '/' },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('../pages/NotFoundPage.vue') }
]


const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

// Proteksi halaman berdasarkan session dan role.
router.beforeEach((to) => {
  const auth = useAuthStore()
  const guest = useGuestStore()

  // Pesanan tamu yang masih berjalan tidak boleh meninggalkan halaman lacak.
  if (guest.locked && to.name !== 'guest-track') {
    return {
      name: 'guest-track',
      params: { code: guest.lastOrderCode },
      query: { t: guest.guestToken },
    }
  }

  // Pengguna yang sudah login tidak perlu kembali ke login.
  if (to.meta.public && auth.isSignedIn) {
    return auth.homePath
  }

  // Proteksi seluruh halaman yang memiliki meta.role.
  if (to.meta.role) {

    // Belum login.
    if (!auth.isSignedIn) {
      return {
        name: 'login',
        query: {
          redirect: to.fullPath,
        },
      }
    }

    // Sudah login tetapi role tidak sesuai.
    if (auth.user.role !== to.meta.role) {
      return auth.homePath
    }
  }

  return true
})

export default router
