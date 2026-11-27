<script setup>
import { categoryOptions } from '../../data/catalog'
import FormField from '../atoms/FormField.vue'
import AppIcon from '../atoms/AppIcon.vue'
const props = defineProps({ tenants: { type: Array, default: () => [] }, query: String, tenantId: String, sort: String, category: String })
const emit = defineEmits(['update:query', 'update:tenantId', 'update:sort', 'update:category', 'reset'])
</script>
<template>
  <div class="filters">
    <div class="filters__search field">
      <label class="field__label" for="menu-search">Cari menu</label>
      <div class="input-wrap"><AppIcon name="Search" :size="18" /><input id="menu-search" class="input" type="search" placeholder="Nama menu atau tenant" :value="query" @input="emit('update:query', $event.target.value)" /></div>
    </div>
    <FormField id="filter-tenant" label="Tenant">
      <select id="filter-tenant" class="input" :value="tenantId" @change="emit('update:tenantId', $event.target.value)">
        <option value="semua">Semua tenant</option><option v-for="tenant in tenants" :key="tenant.id" :value="tenant.id">{{ tenant.isOpen ? tenant.name : `${tenant.name} (tutup)` }}</option>
      </select>
    </FormField>
    <FormField id="sort-menu" label="Urutkan">
      <select id="sort-menu" class="input" :value="sort" @change="emit('update:sort', $event.target.value)">
        <option value="populer">Paling populer</option><option value="harga-naik">Harga termurah</option><option value="harga-turun">Harga termahal</option>
      </select>
    </FormField>
    <div class="filters__chips"><div class="field"><span class="field__label">Kategori</span><div class="chips"><button v-for="item in categoryOptions" :key="item.value" type="button" class="chip" :aria-pressed="category === item.value" @click="emit('update:category', item.value)">{{ item.label }}</button></div></div></div>
  </div>
</template>
