<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { roles } from '../../data/navigation'
import { useCartStore } from '../../stores/cart'
import { useGuestStore } from '../../stores/guest'
import AppIcon from '../atoms/AppIcon.vue'
import QrCodePreview from '../molecules/QrCodePreview.vue'

const props = defineProps({
  error: {
    type: String,
    default: '',
  },
  loading: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['submit', 'clear-error'])

const selectedRole = ref('pembeli')
const email = ref('')
const password = ref('')
const showPassword = ref(false)
const cart = useCartStore()
const guest = useGuestStore()
const router = useRouter()

const tablePanelOpen = ref(false)
const tablePresets = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']
const selectedTable = ref(guest.tableCode || 'A1')

const tableQrValue = computed(() =>
  `${window.location.origin}${window.location.pathname}#/meja/${selectedTable.value}`
)

function startTable(code) {
  cart.setTable(code)
  guest.startTable(code)
  router.push(`/meja/${code}`)
}

const roleOptions = computed(() =>
  roles.map(({ id, label }) => ({
    id,
    label,
  }))
)

const roleButtonClass = 'flex min-h-[39px] min-w-0 flex-1 items-center justify-center rounded-[var(--radius-pill)] border px-2 text-center text-[length:var(--text-xs)] font-semibold transition-colors sm:flex-none sm:px-[var(--space-4)] sm:text-[length:var(--text-sm)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--green-500)] focus-visible:ring-offset-2'
const roleButtonActive = 'border-[var(--green-800)] bg-[var(--green-800)] text-[var(--on-green)]'
const roleButtonIdle = 'border-[var(--line)] bg-[var(--white)] text-[var(--ink-soft)] hover:border-[var(--green-500)] hover:bg-[var(--green-50)]'

const selectedRoleInfo = computed(() =>
  roles.find((role) => role.id === selectedRole.value) ?? roles[0]
)

function submitLogin() {
  emit('submit', {
    email: email.value.trim(),
    password: password.value,
    role: selectedRoleInfo.value,
  })
}
</script>



<template>
  <section class="
      w-full min-w-0
      rounded-[var(--radius-lg)]
      border border-[var(--line)]
      bg-[var(--white)]
      p-[var(--space-4)]
      shadow-[var(--shadow-card)]

      sm:p-[clamp(22px,3.5vw,36px)]
    ">

    <!-- HEADER -->
    <header class="mb-[var(--space-5)]">
      <p class="text-[length:var(--text-xs)] font-extrabold tracking-[0.12em] text-[var(--green-700)]">
        SELAMAT DATANG
      </p>

      <h2 class="mt-[var(--space-2)] text-[length:var(--text-2xl)] font-bold leading-tight text-[var(--ink)]">
        Masuk ke SmartCanteen
      </h2>

      <p class="mt-2 text-[length:var(--text-sm)] text-[var(--ink-soft)]">
        Masukkan akun dan pilih jenis akun yang ingin digunakan.
      </p>
    </header>

    <form class="flex min-w-0 flex-col gap-[var(--space-4)]" @submit.prevent="submitLogin">

      <!-- ROLE SELECTOR -->
      <fieldset class="flex min-w-0 flex-col gap-[var(--space-2)]">
        <legend class="mb-1 text-[length:var(--text-sm)] font-semibold text-[var(--ink)]">
          Masuk sebagai
        </legend>

        <div class="flex w-full flex-wrap gap-[var(--space-2)]">

          <button v-for="role in roleOptions" :key="role.id" type="button" :aria-pressed="selectedRole === role.id && !tablePanelOpen"
            @click="() => { selectedRole = role.id; tablePanelOpen = false; emit('clear-error') }"
            :class="[roleButtonClass, selectedRole === role.id && !tablePanelOpen ? roleButtonActive : roleButtonIdle]">
            {{ role.label }}
          </button>

          <button type="button" :aria-pressed="tablePanelOpen"
            @click="() => { tablePanelOpen = !tablePanelOpen; emit('clear-error') }"
            :class="[roleButtonClass, 'whitespace-nowrap text-[10px] sm:text-[length:var(--text-sm)]', tablePanelOpen ? roleButtonActive : roleButtonIdle]">
            Pesan dari Meja
          </button>

        </div>

        <p v-if="!tablePanelOpen" class="text-[length:var(--text-xs)] leading-relaxed text-[var(--ink-soft)]">
          {{ selectedRoleInfo?.summary }}
        </p>
      </fieldset>

      <!-- TABLE ORDER PANEL -->
      <div
        v-if="tablePanelOpen"
        class="flex flex-col items-center gap-[var(--space-3)] rounded-[var(--radius-md)] border border-[var(--line)] bg-[var(--white)] p-[var(--space-3)]"
      >
        <QrCodePreview :value="tableQrValue" :size="144" />
        <div class="flex flex-wrap justify-center gap-2">
          <button
            v-for="code in tablePresets"
            :key="code"
            type="button"
            class="chip"
            :aria-pressed="selectedTable === code"
            @click="selectedTable = code"
          >
            {{ code }}
          </button>
        </div>
        <button type="button" class="btn btn--primary btn--block" @click="startTable(selectedTable)">
          Buka menu Meja {{ selectedTable }}
          <AppIcon name="ArrowRight" :size="16" />
        </button>
      </div>

      <template v-else>
      <!-- EMAIL -->
      <div class="flex min-w-0 flex-col gap-[var(--space-1)]">
        <label for="login-email" class="text-[length:var(--text-sm)] font-semibold text-[var(--ink)]">
          Email
        </label>

        <div class="relative flex min-w-0 items-center">
          <span class="pointer-events-none absolute left-[var(--space-3)] flex items-center text-[var(--ink-soft)]">
            <AppIcon name="CircleUserRound" :size="18" />
          </span>

          <input id="login-email" v-model="email" type="email" name="email" placeholder="nama@email.com"
            autocomplete="username" @input="emit('clear-error')" required class="
              block min-h-[48px] w-full min-w-0
              rounded-[var(--radius-md)]
              border border-[var(--line)]
              bg-[var(--white)]
              py-2 pl-[2.6rem] pr-[var(--space-3)]
              text-[length:var(--text-md)]
              text-[var(--ink)]
              outline-none
              transition

              placeholder:text-[var(--ink-soft)]
              focus:border-[var(--green-700)]
              focus:ring-2
              focus:ring-[var(--green-100)]
            " />
        </div>
      </div>

      <!-- PASSWORD -->
      <div class="flex min-w-0 flex-col gap-[var(--space-1)]">
        <label for="login-password" class="text-[length:var(--text-sm)] font-semibold text-[var(--ink)]">
          Kata sandi
        </label>

        <div class="relative flex min-w-0 items-center">
          <span class="pointer-events-none absolute left-[var(--space-3)] flex items-center text-[var(--ink-soft)]">
            <AppIcon name="ShieldCheck" :size="18" />
          </span>

          <input id="login-password" v-model="password" @input="emit('clear-error')"
            :type="showPassword ? 'text' : 'password'" name="password"
            placeholder="Masukkan kata sandi" autocomplete="current-password" required class="
              block min-h-[48px] w-full min-w-0
              rounded-[var(--radius-md)]
              border border-[var(--line)]
              bg-[var(--white)]
              py-2 pl-[2.6rem] pr-[3.25rem]
              text-[length:var(--text-md)]
              text-[var(--ink)]
              outline-none
              transition

              placeholder:text-[var(--ink-soft)]
              focus:border-[var(--green-700)]
              focus:ring-2
              focus:ring-[var(--green-100)]
            " />

          <button
            type="button"
            class="absolute right-1 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-[var(--radius-md)] text-[var(--ink-soft)] transition-colors hover:bg-[var(--green-50)] hover:text-[var(--green-800)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--green-500)]"
            :aria-label="showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'"
            :aria-pressed="showPassword"
            @click="showPassword = !showPassword"
          >
            <AppIcon :name="showPassword ? 'EyeOff' : 'Eye'" :size="18" />
          </button>
        </div>
      </div>


      <p v-if="props.error"
        class="flex items-start gap-2 rounded-[var(--radius-md)] border border-[var(--danger-fg)]/20 bg-[var(--danger-bg)] px-3 py-2.5 text-sm text-[var(--danger-fg)]"
        role="alert">
        <AppIcon name="AlertCircle" :size="18" />
        <span>{{ props.error }}</span>
      </p>


      <!-- SUBMIT -->
      <button type="submit" :disabled="props.loading" class="
          mt-[var(--space-1)]
          flex min-h-[48px] w-full
          items-center justify-center gap-2
          rounded-[var(--radius-md)]
          border border-transparent
          bg-[var(--green-800)]
          px-[var(--space-4)]
          text-[length:var(--text-sm)]
          font-bold
          text-[var(--on-green)]
          transition-colors

          hover:bg-[var(--green-900)]
          focus-visible:outline-none
          focus-visible:ring-2
          focus-visible:ring-[var(--green-500)]
          focus-visible:ring-offset-2
        ">
        Masuk sebagai {{ selectedRoleInfo?.label }}

        <AppIcon name="ArrowRight" :size="18" />
      </button>

      </template>

    </form>
  </section>
</template>
