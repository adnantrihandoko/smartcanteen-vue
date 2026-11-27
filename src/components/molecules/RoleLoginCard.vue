<script setup>
import AppIcon from '../atoms/AppIcon.vue'
import BaseButton from '../atoms/BaseButton.vue'

defineProps({
  role: {
    type: Object,
    required: true,
  },
})

defineEmits(['select'])
</script>

<template>
  <article class="login-role-card">
    <div class="login-role-card__icon">
      <AppIcon :name="role.icon" :size="28" />
    </div>

    <div class="login-role-card__content">
      <p class="login-role-card__eyebrow">
        {{ role.audience }}
      </p>

      <h2>{{ role.label }}</h2>

      <p class="login-role-card__description">
        {{ role.summary }}
      </p>
    </div>

    <BaseButton
      block
      @click="$emit('select', role)"
    >
      Masuk sebagai {{ role.label }}
      <AppIcon name="ArrowRight" :size="17" />
    </BaseButton>
  </article>
</template>