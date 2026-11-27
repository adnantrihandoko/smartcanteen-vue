const DEMO_SELLER_EMAIL = 'penjual@smartcanteen.demo'

export const tenants = [
  { id: 'tn-01', slug: 'warung-bu-sari', name: 'Warung Bu Sari', logoUrl: null, isOpen: true, ownerEmail: DEMO_SELLER_EMAIL, description: 'Masakan rumahan: nasi, lauk hangat, dan soto.' },
  { id: 'tn-02', slug: 'mie-bakso-pak-dedi', name: 'Mie & Bakso Pak Dedi', logoUrl: null, isOpen: true, ownerEmail: DEMO_SELLER_EMAIL, description: 'Mie ayam dan bakso sapi dengan kuah kaldu.' },
  { id: 'tn-03', slug: 'kedai-segar', name: 'Kedai Segar', logoUrl: null, isOpen: true, ownerEmail: DEMO_SELLER_EMAIL, description: 'Es, jus buah, dan kopi untuk teman kuliah.' },
  { id: 'tn-04', slug: 'pojok-jajan', name: 'Pojok Jajan', logoUrl: null, isOpen: true, ownerEmail: DEMO_SELLER_EMAIL, description: 'Gorengan, jajanan pasar, dan camilan sore.' },
  { id: 'tn-05', slug: 'dapur-geprek', name: 'Dapur Geprek', logoUrl: null, isOpen: false, ownerEmail: DEMO_SELLER_EMAIL, description: 'Ayam geprek dengan pilihan tingkat pedas.' },
]

export const products = [
  // Warung Bu Sari
  {
    id: 'pr-01', tenantId: 'tn-01', name: 'Nasi Goreng Spesial', category: 'makanan_berat',
    price: 18000, stock: 24, minStock: 5, soldCount: 42, imageUrl: null,
    description: 'Nasi goreng dengan telur, ayam, dan sambal rumahan.', active: true,
  },
  {
    id: 'pr-02', tenantId: 'tn-01', name: 'Soto Ayam Kampung', category: 'makanan_berat',
    price: 22000, stock: 12, minStock: 5, soldCount: 31, imageUrl: null,
    description: 'Kuah soto ayam kampung dengan lontong dan sambal.', active: true,
  },
  {
    id: 'pr-03', tenantId: 'tn-01', name: 'Nasi Ulam', category: 'makanan_berat',
    price: 16000, stock: 4, minStock: 5, soldCount: 8, imageUrl: null,
    description: 'Nasi ulam dengan rempah dan taburan kacang.', active: true,
  },
  {
    id: 'pr-04', tenantId: 'tn-01', name: 'Es Teh Manis', category: 'minuman',
    price: 5000, stock: 40, minStock: 5, soldCount: 55, imageUrl: null,
    description: 'Es teh manis segar, cocok menemani makan.', active: true,
  },

  // Mie & Bakso Pak Dedi
  {
    id: 'pr-05', tenantId: 'tn-02', name: 'Mie Ayam Bakso', category: 'makanan_berat',
    price: 20000, stock: 18, minStock: 5, soldCount: 47, imageUrl: null,
    description: 'Mie ayam dengan bakso sapi dan kuah kaldu.', active: true,
  },
  {
    id: 'pr-06', tenantId: 'tn-02', name: 'Bakso Sapi', category: 'makanan_berat',
    price: 15000, stock: 0, minStock: 5, soldCount: 20, imageUrl: null,
    description: 'Bakso sapi kenyal dengan kuah panas.', active: true,
  },
  {
    id: 'pr-07', tenantId: 'tn-02', name: 'Mie Goreng', category: 'makanan_berat',
    price: 17000, stock: 15, minStock: 5, soldCount: 14, imageUrl: null,
    description: 'Mie goreng dengan sayur dan telur.', active: true,
  },
  {
    id: 'pr-08', tenantId: 'tn-02', name: 'Es Jeruk', category: 'minuman',
    price: 6000, stock: 30, minStock: 5, soldCount: 25, imageUrl: null,
    description: 'Es jeruk peras segar.', active: true,
  },

  // Kedai Segar
  {
    id: 'pr-09', tenantId: 'tn-03', name: 'Jus Alpukat', category: 'minuman',
    price: 12000, stock: 10, minStock: 5, soldCount: 18, imageUrl: null,
    description: 'Jus alpukat segar dengan susu kental manis.', active: true,
  },
  {
    id: 'pr-10', tenantId: 'tn-03', name: 'Kopi Susu', category: 'minuman',
    price: 9000, stock: 22, minStock: 5, soldCount: 38, imageUrl: null,
    description: 'Kopi susu gula aren, disajikan hangat atau dingin.', active: true,
  },
  {
    id: 'pr-11', tenantId: 'tn-03', name: 'Air Mineral', category: 'minuman',
    price: 4000, stock: 50, minStock: 5, soldCount: 12, imageUrl: null,
    description: 'Air mineral kemasan 600 ml.', active: true,
  },

  // Pojok Jajan
  {
    id: 'pr-12', tenantId: 'tn-04', name: 'Risoles Sayur', category: 'jajanan',
    price: 6000, stock: 20, minStock: 5, soldCount: 16, imageUrl: null,
    description: 'Risoles kulit tipis dengan isian sayur.', active: true,
  },
  {
    id: 'pr-13', tenantId: 'tn-04', name: 'Cireng Bumbu Rujak', category: 'jajanan',
    price: 7000, stock: 6, minStock: 5, soldCount: 11, imageUrl: null,
    description: 'Cireng renyah dengan bumbu rujak pedas.', active: true,
  },
  {
    id: 'pr-14', tenantId: 'tn-04', name: 'Roti Bakar', category: 'makanan_ringan',
    price: 10000, stock: 3, minStock: 5, soldCount: 7, imageUrl: null,
    description: 'Roti bakar dengan selai cokelat.', active: true,
  },

  // Dapur Geprek (tenant sedang tutup)
  {
    id: 'pr-15', tenantId: 'tn-05', name: 'Ayam Geprek', category: 'makanan_berat',
    price: 19000, stock: 9, minStock: 5, soldCount: 28, imageUrl: null,
    description: 'Ayam geprek dengan sambal bawang.', active: true,
  },
]

export const categoryOptions = [
  { value: 'semua', label: 'Semua' },
  { value: 'makanan_berat', label: 'Makanan berat' },
  { value: 'makanan_ringan', label: 'Makanan ringan' },
  { value: 'jajanan', label: 'Jajanan' },
  { value: 'minuman', label: 'Minuman' },
]

export const designTokens = [
  { token: '--green-900', name: 'Forest 900', hex: '#0e3527', use: 'Navigasi dan background utama' },
  { token: '--green-800', name: 'Forest 800', hex: '#144936', use: 'Tombol utama dan aksen' },
  { token: '--green-700', name: 'Forest 700', hex: '#1c5f46', use: 'Ikon dan aksen sekunder' },
  { token: '--green-500', name: 'Forest 500', hex: '#3b8566', use: 'Fokus dan hover' },
  { token: '--green-100', name: 'Green 100', hex: '#d8eadf', use: 'Latar ikon dan status' },
  { token: '--green-50', name: 'Green 50', hex: '#edf6f0', use: 'Latar lembut' },
  { token: '--cream', name: 'Cream', hex: '#f6f0e3', use: 'Latar halaman' },
  { token: '--cream-deep', name: 'Cream Deep', hex: '#ece3cd', use: 'Latar chip dan badge' },
  { token: '--white', name: 'White', hex: '#ffffff', use: 'Card dan input' },
  { token: '--line', name: 'Line', hex: '#e4dac3', use: 'Border' },
  { token: '--ink', name: 'Ink', hex: '#17241d', use: 'Teks utama' },
  { token: '--ink-soft', name: 'Ink Soft', hex: '#52635a', use: 'Teks pendukung' },
]
