<script setup>
defineProps({ id: String, label: String, error: String, hint: String })
</script>
<template>
  <div class="field">
    <label class="field__label" :for="id">{{ label }}</label>
    <slot />
    <p v-if="hint && !error" class="field__hint">{{ hint }}</p>
    <p v-if="error" class="field__error" role="alert">{{ error }}</p>
  </div>
</template>
