<script setup>
defineProps({ title: String, subtitle: String, flush: Boolean })
</script>
<template>
  <section class="card">
    <header v-if="title" class="card__header" :style="flush ? { paddingBottom: 'var(--space-4)' } : undefined">
      <div><h2>{{ title }}</h2><p v-if="subtitle" class="card__subtitle">{{ subtitle }}</p></div>
      <slot name="action" />
    </header>
    <div v-if="!flush" class="card__body"><slot /></div>
    <slot v-else />
  </section>
</template>
