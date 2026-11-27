<script setup>
import { computed, reactive, ref } from 'vue'
import PageHeader from '../../components/atoms/PageHeader.vue'
import BaseButton from '../../components/atoms/BaseButton.vue'
import AppIcon from '../../components/atoms/AppIcon.vue'
import CardSection from '../../components/atoms/CardSection.vue'
import EmptyState from '../../components/atoms/EmptyState.vue'
import StatusBadge from '../../components/atoms/StatusBadge.vue'
import ChipGroup from '../../components/atoms/ChipGroup.vue'
import ModalDialog from '../../components/molecules/ModalDialog.vue'
import ConfirmDialog from '../../components/molecules/ConfirmDialog.vue'
import { useAuthStore } from '../../stores/auth'
import { useCatalogStore } from '../../stores/catalog'
import { categoryOptions } from '../../data/catalog'

const auth = useAuthStore()
const catalog = useCatalogStore()

const search = ref('')
const category = ref('semua')

const formCategories = categoryOptions.filter((c) => c.value !== 'semua')
const defaultCategory = formCategories[0]?.value ?? 'makanan_berat'

const categoryChips = [
  categoryOptions.find((c) => c.value === 'semua') ?? { value: 'semua', label: 'Semua' },
  ...formCategories.map(({ value, label }) => ({ value, label })),
]

const modalOpen = ref(false)
const editingId = ref(null)
const formError = ref('')

const form = reactive({
  tenantId: '', name: '', category: defaultCategory,
  price: 0, stock: 0, minStock: 5, description: '', active: true,
})

const primaryTenant = computed(() => catalog.primaryTenantForOwner(auth.user?.email))
const hasTenant = computed(() => Boolean(primaryTenant.value))

const filtered = computed(() => {
  const q = search.value.trim().toLowerCase()
  return catalog.productsForOwner(auth.user?.email).filter((p) => {
    if (category.value !== 'semua' && p.category !== category.value) return false
    if (!q) return true
    return p.name.toLowerCase().includes(q)
  })
})

const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n ?? 0)

function resetForm() {
  Object.assign(form, {
    tenantId: primaryTenant.value?.id ?? '',
    name: '', category: defaultCategory, price: 0, stock: 0, minStock: 5,
    description: '', active: true,
  })
  editingId.value = null
  formError.value = ''
}

function openCreate() {
  if (!hasTenant.value) return
  resetForm()
  modalOpen.value = true
}

function openEdit(p) {
  editingId.value = p.id
  Object.assign(form, {
    tenantId: p.tenantId, name: p.name, category: p.category,
    price: p.price, stock: p.stock, minStock: p.minStock,
    description: p.description, active: p.active,
  })
  formError.value = ''
  modalOpen.value = true
}

function save() {
  if (!form.name.trim()) return (formError.value = 'Nama menu wajib diisi.')
  if (!(form.price > 0)) return (formError.value = 'Harga harus lebih dari 0.')
  if (form.stock < 0 || form.minStock < 0) return (formError.value = 'Stok tidak boleh negatif.')
  if (!formCategories.some((c) => c.value === form.category)) {
    return (formError.value = 'Pilih kategori produk yang valid.')
  }
  if (!primaryTenant.value) return (formError.value = 'Akun ini belum terhubung ke tenant mana pun.')

  const payload = {
    ...form,
    tenantId: primaryTenant.value.id,
    stock: Math.floor(Number(form.stock) || 0),
    minStock: Math.floor(Number(form.minStock) || 0),
  }

  if (editingId.value) catalog.updateProduct(editingId.value, payload)
  else catalog.addProduct(payload)

  modalOpen.value = false
  resetForm()
}

const deleteDialog = ref({ open: false, product: null })

function askRemove(p) {
  deleteDialog.value = { open: true, product: p }
}

function closeDeleteDialog() {
  deleteDialog.value = { open: false, product: null }
}

function confirmDelete() {
  const p = deleteDialog.value.product
  closeDeleteDialog()
  if (p) catalog.removeProduct(p.id)
}
</script>

<template>
  <div class="flex min-w-0 w-full flex-col gap-[var(--space-5)]">
    <PageHeader title="Manajemen Menu" description="Atur makanan dan minuman yang dijual tenant Anda.">
      <template #action>
        <BaseButton :disabled="!hasTenant" @click="openCreate">
          <AppIcon name="Plus" :size="18" /> Tambah menu
        </BaseButton>
      </template>
    </PageHeader>

    <p v-if="hasTenant" class="notice">
      <AppIcon name="Store" :size="18" />
      <span>Menu dikelola untuk tenant <strong>{{ primaryTenant.name }}</strong>.</span>
    </p>
    <p v-else class="notice notice--danger" role="alert">
      <AppIcon name="AlertCircle" :size="18" />
      <span>Akun Anda belum terhubung ke tenant. Hubungi admin untuk menautkan tenant.</span>
    </p>

    <div class="toolbar flex min-w-0 flex-col gap-[var(--space-3)] sm:flex-row sm:items-end sm:justify-between">
      <div class="field w-full min-w-0 sm:max-w-xs">
        <label for="seller-menu-search" class="field__label">Cari menu</label>
        <input id="seller-menu-search" v-model="search" class="input" placeholder="Cari nama menu…" />
      </div>
      <ChipGroup v-model="category" :options="categoryChips" label="Kategori" />
    </div>

    <CardSection title="Daftar menu" :flush="true" class="min-w-0">
      <EmptyState v-if="filtered.length === 0" icon="Utensils" title="Belum ada menu"
        :description="search || category !== 'semua'
          ? 'Tidak ada menu yang cocok dengan filter.'
          : 'Tambahkan menu pertama untuk memulai.'">
        <BaseButton v-if="hasTenant" size="sm" variant="secondary" @click="openCreate">
          <AppIcon name="Plus" :size="16" /> Tambah menu
        </BaseButton>
      </EmptyState>

      <div v-else class="w-full min-w-0 overflow-x-auto">
        <table class="w-full min-w-[720px] text-left text-[length:var(--text-sm)]">
          <thead class="bg-[var(--green-50)] text-[length:var(--text-xs)] uppercase tracking-wide text-[var(--ink-soft)]">
            <tr>
              <th class="px-[var(--space-3)] py-[var(--space-3)]">Menu</th>
              <th class="px-[var(--space-3)] py-[var(--space-3)]">Kategori</th>
              <th class="px-[var(--space-3)] py-[var(--space-3)] text-right">Harga</th>
              <th class="px-[var(--space-3)] py-[var(--space-3)] text-right">Stok</th>
              <th class="px-[var(--space-3)] py-[var(--space-3)]">Status</th>
              <th class="px-[var(--space-3)] py-[var(--space-3)] text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in filtered" :key="p.id" class="border-t border-[var(--line)]">
              <td class="px-[var(--space-3)] py-[var(--space-3)]">
                <p class="font-semibold text-[var(--ink)] break-words">{{ p.name }}</p>
                <p v-if="p.description" class="text-[length:var(--text-xs)] text-[var(--ink-soft)] break-words">{{ p.description }}</p>
              </td>
              <td class="px-[var(--space-3)] py-[var(--space-3)]">
                {{ categoryOptions.find(c => c.value === p.category)?.label ?? p.category }}
              </td>
              <td class="px-[var(--space-3)] py-[var(--space-3)] text-right whitespace-nowrap">{{ fmt(p.price) }}</td>
              <td class="px-[var(--space-3)] py-[var(--space-3)] text-right">{{ p.stock }}</td>
              <td class="px-[var(--space-3)] py-[var(--space-3)]">
                <StatusBadge :tone="p.active ? 'success' : 'neutral'">{{ p.active ? 'Aktif' : 'Nonaktif' }}</StatusBadge>
              </td>
              <td class="px-[var(--space-3)] py-[var(--space-3)] text-right">
                <div class="flex justify-end gap-1">
                  <button type="button" class="rounded-[var(--radius-md)] p-1.5 text-[var(--ink-soft)] hover:bg-[var(--green-50)]" title="Edit" @click="openEdit(p)">
                    <AppIcon name="Pencil" :size="16" />
                  </button>
                  <button type="button" class="rounded-[var(--radius-md)] p-1.5 text-[var(--ink-soft)] hover:bg-[var(--green-50)]"
                          :title="p.active ? 'Nonaktifkan' : 'Aktifkan'" @click="catalog.toggleProductActive(p.id)">
                    <AppIcon :name="p.active ? 'EyeOff' : 'Eye'" :size="16" />
                  </button>
                  <button type="button" class="rounded-[var(--radius-md)] p-1.5 text-[var(--danger-fg)] hover:bg-[var(--danger-bg)]" title="Hapus" @click="askRemove(p)">
                    <AppIcon name="Trash2" :size="16" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </CardSection>

    <ModalDialog :open="modalOpen" :title="editingId ? 'Edit menu' : 'Tambah menu'" @close="modalOpen = false">
      <form class="flex min-w-0 flex-col gap-[var(--space-3)]" @submit.prevent="save">
        <div class="field">
          <span class="field__label">Tenant</span>
          <div class="rounded-[var(--radius-md)] border border-[var(--line)] bg-[var(--green-50)] px-[var(--space-3)] py-2 text-[length:var(--text-sm)] text-[var(--ink)] break-words">
            <AppIcon name="Store" :size="14" class="mr-1 inline-block align-[-2px]" />
            {{ primaryTenant?.name ?? '—' }}
          </div>
        </div>

        <div class="field">
          <label class="field__label" for="menu-name">Nama menu</label>
          <input id="menu-name" v-model="form.name" class="input" required />
        </div>

        <div class="grid grid-cols-1 gap-[var(--space-3)] sm:grid-cols-2">
          <div class="field min-w-0">
            <label class="field__label" for="menu-category">Kategori</label>
            <select id="menu-category" v-model="form.category" class="input">
              <option v-for="c in formCategories" :key="c.value" :value="c.value">{{ c.label }}</option>
            </select>
          </div>
          <div class="field min-w-0">
            <label class="field__label" for="menu-price">Harga (Rp)</label>
            <input id="menu-price" v-model.number="form.price" type="number" min="0" class="input" required />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-[var(--space-3)]">
          <div class="field min-w-0">
            <label class="field__label" for="menu-stock">Stok</label>
            <input id="menu-stock" v-model.number="form.stock" type="number" min="0" step="1" class="input" required />
          </div>
          <div class="field min-w-0">
            <label class="field__label" for="menu-minstock">Batas minimum</label>
            <input id="menu-minstock" v-model.number="form.minStock" type="number" min="0" step="1" class="input" required />
          </div>
        </div>

        <div class="field">
          <label class="field__label" for="menu-desc">Deskripsi</label>
          <textarea id="menu-desc" v-model="form.description" rows="3" class="input" />
        </div>

        <label class="flex items-center gap-2 text-[length:var(--text-sm)]">
          <input v-model="form.active" type="checkbox" />
          Tampilkan sebagai menu aktif
        </label>

        <p v-if="formError" class="rounded-[var(--radius-md)] bg-[var(--danger-bg)] px-3 py-2 text-[length:var(--text-sm)] text-[var(--danger-fg)] break-words">
          {{ formError }}
        </p>

        <div class="mt-2 flex flex-wrap justify-end gap-2">
          <BaseButton type="button" variant="ghost" @click="modalOpen = false">Batal</BaseButton>
          <BaseButton type="submit">{{ editingId ? 'Simpan perubahan' : 'Tambah menu' }}</BaseButton>
        </div>
      </form>
    </ModalDialog>

    <ConfirmDialog
      :open="deleteDialog.open"
      title="Hapus menu"
      :message="`Menu &quot;${deleteDialog.product?.name ?? ''}&quot; akan dihapus dari katalog. Tindakan ini tidak dapat dibatalkan.`"
      confirm-label="Hapus menu"
      variant="danger"
      @confirm="confirmDelete"
      @cancel="closeDeleteDialog"
    />
  </div>
</template>