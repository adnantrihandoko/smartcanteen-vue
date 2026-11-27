<script setup>
import EmptyState from '../atoms/EmptyState.vue'
defineProps({ caption: String, columns: { type: Array, required: true }, icon: { type: String, default: 'ClipboardList' }, title: String, description: String })
</script>
<template>
    <div class="table-scroll" tabindex="0" role="region" :aria-label="caption">
      <table class="table"><caption class="sr-only">{{ caption }}</caption><thead><tr><th v-for="column in columns" :key="column" scope="col">{{ column }}</th></tr></thead></table>
    </div>
    <EmptyState :icon="icon" :title="title" :description="description" />
</template>
