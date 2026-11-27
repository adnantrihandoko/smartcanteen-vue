# SmartCanteen — Vue 3 + Tailwind CSS

Migrasi dari file `SmartCanteen.html` ke aplikasi Vue 3 dengan Vite, Tailwind CSS, Vue Router, dan Pinia. Struktur komponen mengikuti **Atomic Design** agar komponen UI, halaman, data, dan state tidak bercampur.

## Menjalankan proyek

```bash
npm install
npm run dev
```

Build produksi:

```bash
npm run build
npm run preview
```

## Struktur proyek

```text
src/
├── app/                    # Root Vue application
├── assets/                 # Tailwind entry point dan design tokens
├── components/
│   ├── atoms/              # Button, Badge, Field, EmptyState, Icon, PageHeader
│   ├── molecules/          # ProductCard, TenantCard, StatCard, OrderCard, dll.
│   └── organisms/          # AppShell, Topbar, Sidebar, CartDrawer, Modal
├── data/                   # Data katalog dan konfigurasi navigasi
├── layouts/                # Layout aplikasi
├── pages/
│   ├── buyer/              # Area pembeli
│   ├── seller/             # Area tenant/penjual
│   └── cashier/            # Area kasir
├── router/                 # Konfigurasi Vue Router
├── stores/                 # Pinia: katalog, autentikasi, keranjang, pesanan, tamu
└── utils/                  # Format mata uang/tanggal dan localStorage
```

## Fitur yang dipertahankan

- Perpindahan peran Pembeli, Penjual, dan Kasir.
- Responsive app shell: sidebar desktop, topbar, mobile drawer, dan bottom navigation.
- Katalog tenant dan produk.
- Filter pencarian produk, tenant, kategori, dan pengurutan harga/popularitas.
- Keranjang yang membatasi satu transaksi untuk satu tenant, kontrol kuantitas, validasi stok, dan konfirmasi pergantian tenant.
- Login berbasis email/password dan pilihan peran.
- Checkout QRIS/tunai, validasi data pembeli, ringkasan konfirmasi, detail pesanan, serta penyimpanan pesanan di localStorage.
- Pemesanan dari meja berbasis QR asli: QR berisi tautan `#/meja/:kode`, halaman tamu tanpa login, identitas cukup nama + WhatsApp, pesanan memuat nomor meja dan token, serta bisa dilacak di `#/lacak/:kode?t=token`.
- Kiosk pesan mandiri di `#/kiosk`: tampilan layar penuh, tanpa login, menghasilkan nomor antrean, dan pesanan muncul di dashboard penjual/kasir.
- Halaman riwayat, bantuan, dashboard Penjual, dan dashboard Kasir.

## Catatan desain dan migrasi

- Kelas semantik dan token CSS dari sumber dipertahankan di `src/assets/source-design.css` untuk menjaga tampilan serta responsive behaviour. CSS dipisahkan berurutan: `main.css` memuat direktif Tailwind, `source-design.css` memuat style asli, dan `component-overrides.css` memuat aturan tambahan untuk komponen Vue.
- Tailwind CSS sudah aktif dan konfigurasi warna/font berada di `tailwind.config.cjs`. Utility Tailwind dapat digunakan saat pengembangan komponen baru; kelas semantik yang dipakai tetap dipertahankan untuk kompatibilitas visual.
- Data katalog, keranjang, dan pesanan disimpan di browser/localStorage.
- Gambar makanan pada sumber berupa ilustrasi; migrasi ini menggunakan ilustrasi emoji fallback sehingga tetap tidak memerlukan layanan gambar eksternal.
- Tersedia halaman manajemen produk, stok, pesanan tenant, verifikasi kasir, dan laporan penjualan.

## Routing

Aplikasi menggunakan Vue Router dengan hash history. Rute utama:

- `#/` — login
- `#/pembeli/beranda` — beranda pembeli
- `#/pembeli/menu` — katalog
- `#/pembeli/tenant` — daftar tenant
- `#/pembeli/checkout` — checkout
- `#/penjual/dashboard` — dashboard penjual
- `#/kasir/dashboard` — dashboard kasir

## State management

Pinia membagi state ke store sesuai domain:

- `catalog`: katalog produk, tenant, kategori, pencarian, dan produk populer.
- `auth`: akun dan sesi browser.
- `cart`: item keranjang, validasi stok/tenant, drawer, konflik tenant, dan toast.
- `orders`: validasi checkout, pembuatan kode pesanan, dan riwayat pesanan.
- `guest`: sesi pemesan tamu (meja/kiosk), token pesanan, dan status kunci lacak.

## Notifikasi

Notifikasi memakai Web Notification API. Aktifkan lewat tombol lonceng di header; izin diminta saat tombol diklik. Pengaturan aktif/nonaktif dan daftar event yang sudah dikirim disimpan di localStorage agar tidak dobel.

Notifikasi tersedia untuk event: pesanan baru (penjual/kasir), pembayaran menunggu verifikasi dan lunas, pesanan disiapkan/siap diambil/selesai, pembayaran ditolak, pembatalan, serta stok menipis. Klik notifikasi akan membuka halaman terkait. Jika izin ditolak atau browser tidak mendukung, tetap muncul notifikasi dalam aplikasi.

Karena tidak ada backend push, notifikasi hanya muncul saat halaman masih terbuka. Untuk notifikasi saat tab tertutup diperlukan Service Worker + Web Push/VAPID dan server pengirim.

## Deploy ke Netlify

Konfigurasi sudah ada di `netlify.toml`:

- Build command: `npm run build`
- Publish directory: `dist`
- Node version: 20

Hubungkan repository GitHub ini di Netlify (**Add new site → Import an existing project**), lalu deploy. Karena aplikasi memakai hash history, tidak perlu aturan redirect tambahan.
