<script setup>
import { nextTick, ref, watch } from 'vue'
import ModalDialog from './ModalDialog.vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: 'Konfirmasi' },
  message: { type: String, default: '' },
  confirmLabel: { type: String, default: 'Konfirmasi' },
  cancelLabel: { type: String, default: 'Batal' },
  variant: { type: String, default: 'primary' },
  reason: { type: Boolean, default: false },
  reasonLabel: { type: String, default: 'Alasan (opsional)' },
  reasonPlaceholder: { type: String, default: 'Tulis alasan di sini…' },
  hideCancel: { type: Boolean, default: false },
  busy: { type: Boolean, default: false },
})
const emit = defineEmits(['confirm', 'cancel'])

const reasonValue = ref('')
const reasonEl = ref(null)
const confirmEl = ref(null)

watch(
  () => props.open,
  (open) => {
    if (!open) return
    reasonValue.value = ''
    nextTick(() => {
      const target = props.reason ? reasonEl.value : confirmEl.value
      target?.focus()
    })
  },
  { immediate: true }
)

function submit() {
  emit('confirm', props.reason ? reasonValue.value.trim() : true)
}
</script>

<template>
  <ModalDialog :open="open" :title="title" @close="$emit('cancel')">
    <div class="flex flex-col gap-[var(--space-3)]">
      <p v-if="message" class="text-[length:var(--text-sm)] leading-relaxed text-[var(--ink-soft)]">
        {{ message }}
      </p>

      <div v-if="reason" class="field">
        <label class="field__label" for="confirm-dialog-reason">{{ reasonLabel }}</label>
        <textarea
          id="confirm-dialog-reason"
          ref="reasonEl"
          v-model="reasonValue"
          class="input input--area"
          rows="3"
          maxlength="200"
          :placeholder="reasonPlaceholder"
        />
      </div>

      <div class="flex flex-wrap justify-end gap-2 pt-[var(--space-2)]">
        <button
          v-if="!hideCancel"
          type="button"
          class="btn btn--ghost"
          :disabled="busy"
          @click="$emit('cancel')"
        >
          {{ cancelLabel }}
        </button>
        <button
          ref="confirmEl"
          type="button"
          :class="['btn', `btn--${variant}`]"
          :disabled="busy"
          @click="submit"
        >
          {{ confirmLabel }}
        </button>
      </div>
    </div>
  </ModalDialog>
</template>
