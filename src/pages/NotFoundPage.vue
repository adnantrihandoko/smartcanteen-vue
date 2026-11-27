<script setup>
import { RouterLink } from 'vue-router'
import EmptyState from '../components/atoms/EmptyState.vue'
import PageHeader from '../components/atoms/PageHeader.vue'
</script>

<template>
  <PageHeader title="Halaman tidak ditemukan" description="Alamat yang Anda buka tidak tersedia." />
  <div class="card">
    <EmptyState
      icon="SearchX"
      title="404 — Halaman tidak ditemukan"
      description="Periksa kembali alamat atau kembali ke beranda."
    >
      <RouterLink to="/" class="btn btn--primary">Kembali ke beranda</RouterLink>
    </EmptyState>
  </div>
</template>