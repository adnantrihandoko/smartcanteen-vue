<script setup>
import { ref } from 'vue'
import PageHeader from '../../components/atoms/PageHeader.vue'
import AppIcon from '../../components/atoms/AppIcon.vue'
const topics = [
  { title: 'Cara memesan', detail: 'Langkah memilih menu sampai pesanan terkirim.', icon: 'ClipboardList', body: 'Pilih menu dari katalog, tambahkan ke keranjang, pastikan produk berasal dari tenant yang sama, lalu lanjutkan ke checkout dan konfirmasi pesanan.' },
  { title: 'Pembayaran', detail: 'Metode bayar dan proses verifikasi di kasir.', icon: 'Wallet', body: 'Pilih QRIS atau tunai, lalu konfirmasi pembayaran agar kasir dapat memverifikasi pesanan Anda.' },
  { title: 'Pengambilan pesanan', detail: 'Cara mengetahui pesanan siap dan mengambilnya.', icon: 'PackageCheck', body: 'Pantau progres pesanan hingga status Siap diambil, lalu ambil pesanan di tenant yang bersangkutan.' },
  { title: 'Hubungi pengelola', detail: 'Kontak untuk kendala pesanan atau aplikasi.', icon: 'MessageCircle', body: 'Hubungi petugas kantin di lokasi untuk kendala pesanan atau aplikasi.' },
]
const opened = ref(-1)
</script>
<template>
  <PageHeader title="Bantuan" description="Panduan menggunakan SmartCanteen." />
  <ul class="grid grid--2">
    <li v-for="(topic, index) in topics" :key="topic.title" class="card shortcut shortcut--stack">
      <button class="help-topic" type="button" :aria-expanded="opened === index" @click="opened = opened === index ? -1 : index">
        <span class="shortcut__icon"><AppIcon :name="topic.icon" :size="22" /></span>
        <span class="shortcut__text"><strong>{{ topic.title }}</strong><span>{{ topic.detail }}</span></span>
        <AppIcon :name="opened === index ? 'ChevronUp' : 'ChevronDown'" :size="18" />
      </button>
      <p v-if="opened === index" class="help-topic__body">{{ topic.body }}</p>
    </li>
  </ul>
</template>
