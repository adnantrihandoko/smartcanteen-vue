<script setup>
import { onBeforeUnmount, ref, watch } from 'vue'
import { lockScroll, unlockScroll } from '../../utils/scrollLock'

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: '' },
})
const emit = defineEmits(['close'])

const panel = ref(null)

function onKey(event) {
  if (event.key === 'Escape') {
    emit('close')
    return
  }
  if (event.key !== 'Tab' || !panel.value) return

  const focusable = [
    ...panel.value.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    ),
  ]
  if (!focusable.length) return

  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

watch(
  () => props.open,
  (open) => {
    if (open) {
      lockScroll()
      document.addEventListener('keydown', onKey)
    } else {
      unlockScroll()
      document.removeEventListener('keydown', onKey)
    }
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  unlockScroll()
  document.removeEventListener('keydown', onKey)
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 flex items-center justify-center p-[var(--space-4)]"
      role="dialog"
      aria-modal="true"
      :aria-label="title || undefined"
    >
      <div class="absolute inset-0 bg-black/40" aria-hidden="true" @click="$emit('close')" />
      <div
        ref="panel"
        class="relative w-full max-w-lg max-h-[90vh] overflow-y-auto
               rounded-[var(--radius-lg)]
               border border-[var(--line)]
               bg-[var(--white)]
               shadow-[var(--shadow-card)]"
      >
        <header
          v-if="title"
          class="sticky top-0 z-10 flex items-center justify-between gap-[var(--space-3)]
                 border-b border-[var(--line)] bg-[var(--white)]
                 px-[var(--space-4)] py-[var(--space-3)]"
        >
          <h3 class="text-[length:var(--text-md)] font-bold text-[var(--ink)]">{{ title }}</h3>
          <button
            type="button"
            class="rounded-[var(--radius-md)] p-1 text-[var(--ink-soft)] hover:bg-[var(--green-50)]"
            aria-label="Tutup"
            @click="$emit('close')"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
                 fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M18 6 6 18" /><path d="m6 6 12 12" />
            </svg>
          </button>
        </header>
        <div :class="title ? 'p-[var(--space-4)]' : 'p-[var(--space-5)]'"><slot /></div>
      </div>
    </div>
  </Teleport>
</template>
