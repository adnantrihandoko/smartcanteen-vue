<script setup>
import { computed, ref } from 'vue'
import PageHeader from '../../components/atoms/PageHeader.vue'
import StatCard from '../../components/molecules/StatCard.vue'
import CardSection from '../../components/atoms/CardSection.vue'
import EmptyState from '../../components/atoms/EmptyState.vue'
import StatusBadge from '../../components/atoms/StatusBadge.vue'
import BaseButton from '../../components/atoms/BaseButton.vue'
import AppIcon from '../../components/atoms/AppIcon.vue'
import { useAuthStore } from '../../stores/auth'
import { useCatalogStore } from '../../stores/catalog'

const auth = useAuthStore()
const catalog = useCatalogStore()
const editingId = ref(null)
const draft = ref(0)

const sellerProducts = computed(() => catalog.productsForOwner(auth.user?.email))
const safe = computed(() => sellerProducts.value.filter((p) => p.stock > p.minStock))
const low = computed(() => sellerProducts.value.filter((p) => p.stock > 0 && p.stock <= p.minStock))
const empty = computed(() => sellerProducts.value.filter((p) => p.stock === 0))

const tenantName = (id) => catalog.tenantById(id)?.name ?? '—'

function startEdit(p) { editingId.value = p.id; draft.value = p.stock }
function cancel() { editingId.value = null; draft.value = 0 }
function save(id) {
  catalog.setStock(id, Math.floor(Number(draft.value) || 0))
  editingId.value = null
}
function bump(p, delta) {
  catalog.setStock(p.id, Math.max(0, Math.floor((p.stock || 0) + delta)))
}

function toneOf(p) {
  if (p.stock === 0) return 'danger'
  if (p.stock <= p.minStock) return 'warning'
  return 'success'
}
function labelOf(p) {
  if (p.stock === 0) return 'Habis'
  if (p.stock <= p.minStock) return 'Menipis'
  return 'Aman'
}
</script>

<template>
  <div class="flex min-w-0 w-full flex-col gap-[var(--space-5)]">
    <PageHeader title="Manajemen Stok" description="Pantau ketersediaan setiap menu." />

    <div class="grid grid--stats grid--stats-3 !grid-cols-1 sm:!grid-cols-3">
      <StatCard label="Stok aman" icon="PackageCheck" :value="safe.length" />
      <StatCard label="Stok menipis" icon="AlertCircle" :value="low.length" />
      <StatCard label="Stok habis" icon="Package" :value="empty.length" />
    </div>

    <CardSection title="Daftar stok" :flush="true" class="min-w-0">
      <EmptyState v-if="!sellerProducts.length" icon="Package" title="Belum ada data stok"
        description="Stok muncul setelah menu didaftarkan." />
      <div v-else class="w-full min-w-0 overflow-x-auto">
        <table class="w-full min-w-[720px] text-left text-[length:var(--text-sm)]">
          <thead class="bg-[var(--green-50)] text-[length:var(--text-xs)] uppercase tracking-wide text-[var(--ink-soft)]">
            <tr>
              <th class="px-[var(--space-3)] py-[var(--space-3)]">Menu</th>
              <th class="px-[var(--space-3)] py-[var(--space-3)]">Tenant</th>
              <th class="px-[var(--space-3)] py-[var(--space-3)] text-right">Stok tersedia</th>
              <th class="px-[var(--space-3)] py-[var(--space-3)] text-right">Batas minimum</th>
              <th class="px-[var(--space-3)] py-[var(--space-3)]">Status</th>
              <th class="px-[var(--space-3)] py-[var(--space-3)] text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in sellerProducts" :key="p.id" class="border-t border-[var(--line)]">
              <td class="px-[var(--space-3)] py-[var(--space-3)] font-semibold text-[var(--ink)] break-words">{{ p.name }}</td>
              <td class="px-[var(--space-3)] py-[var(--space-3)] break-words">{{ tenantName(p.tenantId) }}</td>
              <td class="px-[var(--space-3)] py-[var(--space-3)] text-right">
                <input v-if="editingId === p.id" v-model.number="draft" type="number" min="0" step="1" class="input w-24 py-1 text-right" />
                <span v-else>{{ p.stock }}</span>
              </td>
              <td class="px-[var(--space-3)] py-[var(--space-3)] text-right">{{ p.minStock }}</td>
              <td class="px-[var(--space-3)] py-[var(--space-3)]">
                <StatusBadge :tone="toneOf(p)">{{ labelOf(p) }}</StatusBadge>
              </td>
              <td class="px-[var(--space-3)] py-[var(--space-3)] text-right">
                <div v-if="editingId === p.id" class="flex flex-wrap justify-end gap-1">
                  <BaseButton size="sm" variant="ghost" @click="cancel">Batal</BaseButton>
                  <BaseButton size="sm" @click="save(p.id)">Simpan</BaseButton>
                </div>
                <div v-else class="flex flex-wrap justify-end gap-1">
                  <button type="button" class="rounded-[var(--radius-md)] p-1.5 text-[var(--ink-soft)] hover:bg-[var(--green-50)]" title="-1" @click="bump(p, -1)">
                    <AppIcon name="Minus" :size="14" />
                  </button>
                  <button type="button" class="rounded-[var(--radius-md)] p-1.5 text-[var(--ink-soft)] hover:bg-[var(--green-50)]" title="+1" @click="bump(p, 1)">
                    <AppIcon name="Plus" :size="14" />
                  </button>
                  <BaseButton size="sm" variant="ghost" @click="startEdit(p)">Ubah</BaseButton>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </CardSection>

  </div>
</template>