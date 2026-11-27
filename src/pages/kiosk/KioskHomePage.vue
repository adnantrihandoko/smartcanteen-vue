<script setup>
import { RouterLink } from 'vue-router'
import AppIcon from '../../components/atoms/AppIcon.vue'
import { useGuestStore } from '../../stores/guest'

const guest = useGuestStore()
</script>

<template>
  <div class="flex min-w-0 flex-col gap-[var(--space-6)]">
    <section class="flex flex-col items-center gap-[var(--space-4)] rounded-[var(--radius-lg)] bg-[var(--green-800)] px-[var(--space-5)] py-[var(--space-7)] text-center text-[var(--on-green)]">
      <span class="grid h-20 w-20 place-items-center rounded-[var(--radius-pill)] bg-[var(--green-100)] text-[var(--green-800)]">
        <AppIcon name="Monitor" :size="40" />
      </span>
      <h1 class="max-w-[20ch] text-[clamp(2rem,5vw,3rem)] font-extrabold leading-tight">Pesan sendiri, tanpa antre</h1>
      <p class="max-w-[52ch] text-[length:var(--text-md)] text-[var(--on-green-soft)]">
        Pilih menu, bayar di kasir, lalu ambil pesanan Anda. Tidak perlu login atau akun.
      </p>
      <RouterLink to="/kiosk/menu" class="btn btn--cream min-h-[64px] px-[var(--space-6)] text-[length:var(--text-lg)]">
        Mulai pesan <AppIcon name="ArrowRight" :size="22" />
      </RouterLink>
    </section>

    <div class="grid grid-cols-1 gap-[var(--space-4)] sm:!grid-cols-3">
      <div class="card flex flex-col items-center gap-[var(--space-2)] p-[var(--space-5)] text-center">
        <AppIcon name="Utensils" :size="28" class="text-[var(--green-700)]" />
        <strong>Pilih menu</strong>
        <span class="text-[length:var(--text-sm)] text-[var(--ink-soft)]">Jelajahi menu dari semua tenant.</span>
      </div>
      <div class="card flex flex-col items-center gap-[var(--space-2)] p-[var(--space-5)] text-center">
        <AppIcon name="Banknote" :size="28" class="text-[var(--green-700)]" />
        <strong>Bayar di kasir</strong>
        <span class="text-[length:var(--text-sm)] text-[var(--ink-soft)]">Tunjukkan nomor antrean ke petugas.</span>
      </div>
      <div class="card flex flex-col items-center gap-[var(--space-2)] p-[var(--space-5)] text-center">
        <AppIcon name="PackageCheck" :size="28" class="text-[var(--green-700)]" />
        <strong>Ambil pesanan</strong>
        <span class="text-[length:var(--text-sm)] text-[var(--ink-soft)]">Pantau status hingga siap diambil.</span>
      </div>
    </div>

    <RouterLink
      v-if="guest.lastOrderCode"
      :to="`/lacak/${guest.lastOrderCode}?t=${guest.guestToken}`"
      class="btn btn--secondary btn--block min-h-[56px]"
    >
      <AppIcon name="ClipboardList" :size="20" /> Lacak pesanan terakhir
    </RouterLink>
  </div>
</template>
