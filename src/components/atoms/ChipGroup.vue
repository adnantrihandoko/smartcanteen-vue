<script setup>
defineProps({
  label: String,
  options: {
    type: Array,
    required: true,
  },
  modelValue: {
    type: [String, Number],
    default: '',
  },
  disabled: Boolean,
})

const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <div class="flex flex-wrap gap-2.5" role="group" :aria-label="label">
    <button v-for="option in options" :key="option.value ?? option" type="button" :disabled="disabled"
      :aria-pressed="(option.value ?? option) === modelValue"
      class="inline-flex min-h-11 items-center justify-center rounded-full border px-6 py-2.5 text-sm font-bold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50"
      :class="(option.value ?? option) === modelValue
          ? 'border-forest-800 bg-forest-800 text-white shadow-sm'
          : 'border-slate-200 bg-white text-slate-600 hover:border-forest-700 hover:bg-forest-700/5 hover:text-forest-800'
        " @click="emit('update:modelValue', option.value ?? option)">
      {{ option.label ?? option }}
    </button>
  </div>
</template>
