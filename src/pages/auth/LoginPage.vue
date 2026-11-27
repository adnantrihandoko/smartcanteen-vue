<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'

import BrandLogo from '../../components/molecules/BrandLogo.vue'
import AppIcon from '../../components/atoms/AppIcon.vue'
import LoginForm from '../../components/organisms/LoginForm.vue'

const router = useRouter()
const auth = useAuthStore()

const loginError = ref('')
const isLoggingIn = ref(false)

function handleLogin(credentials) {
    loginError.value = ''
    isLoggingIn.value = true

    const result = auth.login(
        credentials.email,
        credentials.password,
        credentials.role.id
    )

    isLoggingIn.value = false

    if (!result.ok) {
        loginError.value = result.message
        return
    }

    const requestedPath = router.currentRoute.value.query.redirect

    const safeRedirect =
        typeof requestedPath === 'string' &&
            requestedPath.startsWith('/') &&
            !requestedPath.startsWith('//')
            ? requestedPath
            : auth.homePath

    router.replace(safeRedirect)
}
</script>

<template>
    <div class="flex min-h-screen flex-col bg-[var(--cream)]">

        <!-- HEADER -->
        <header class="w-full bg-[var(--green-900)] text-[var(--on-green)]">
            <div
                class="mx-auto flex min-h-[64px] w-full max-w-[1180px] items-center justify-between gap-3 px-[var(--gutter-left)] py-[var(--space-3)] sm:min-h-[72px] sm:py-[var(--space-4)]">
                <BrandLogo />
            </div>
        </header>

        <!-- MAIN -->
        <main class="
        mx-auto flex w-full max-w-[1180px] flex-1
        flex-col items-center justify-center
        gap-[var(--space-6)]
        px-[var(--gutter-left)]
        py-[var(--space-6)]

        md:flex-row md:items-center md:justify-between
        md:gap-7 md:py-10

        lg:gap-[clamp(32px,7vw,104px)]
        lg:py-[clamp(32px,6vw,76px)]
      ">

            <!-- INTRODUCTION -->
            <section class="
          w-full max-w-[620px]
          text-center

          md:mx-0 md:w-[40%]
          md:max-w-[460px]
          md:flex-none md:text-left

          lg:w-[44%] lg:max-w-[500px]
        ">

                <!-- Icon -->
                <div class="
            mx-auto mb-[var(--space-4)]
            grid h-[52px] w-[52px] place-items-center
            rounded-[18px]
            bg-[var(--green-100)]
            text-[var(--green-800)]

            md:mx-0 md:mb-[var(--space-5)]
            md:h-[62px] md:w-[62px]
          ">
                    <AppIcon name="Utensils" :size="28" />
                </div>

                <!-- Eyebrow -->
                <p class="text-[length:var(--text-xs)] font-extrabold tracking-[0.12em] text-[var(--green-700)]">
                    KANTIN DIGITAL KAMPUS
                </p>

                <!-- Heading -->
                <h1 class="
            mx-auto mt-[var(--space-3)]
            max-w-[18ch]
            text-[clamp(2rem,7vw,2.5rem)]
            font-extrabold leading-[1.12]
            tracking-tight
            text-[var(--green-900)]

            md:mx-0 md:max-w-none
            md:text-[clamp(1.8rem,2.7vw,2.5rem)]

            lg:text-[clamp(2rem,4vw,3.5rem)]
          ">
                    Satu platform untuk pengalaman kantin yang lebih mudah.
                </h1>

                <!-- Description -->
                <p class="
            mx-auto mt-[var(--space-4)]
            max-w-[48ch]
            text-[length:var(--text-sm)]
            leading-relaxed text-[var(--ink-soft)]

            sm:text-[length:var(--text-md)]
            md:mx-0
          ">
                    Pesan makanan, kelola pesanan, dan pantau transaksi
                    dalam satu ekosistem SmartCanteen.
                </p>

                <!-- Features -->
                <div class="
            mt-[var(--space-5)]
            flex flex-wrap justify-center
            gap-x-4 gap-y-3

            md:mt-[var(--space-6)]
            md:flex-col md:items-start md:justify-start

            lg:flex-row lg:flex-wrap
          ">
                    <div class="flex items-center gap-2 text-[length:var(--text-xs)] font-bold text-[var(--green-800)]">
                        <AppIcon name="ShoppingBag" :size="16" />
                        Pemesanan digital
                    </div>

                    <div class="flex items-center gap-2 text-[length:var(--text-xs)] font-bold text-[var(--green-800)]">
                        <AppIcon name="Bell" :size="16" />
                        Notifikasi pesanan
                    </div>

                    <div class="flex items-center gap-2 text-[length:var(--text-xs)] font-bold text-[var(--green-800)]">
                        <AppIcon name="Activity" :size="16" />
                        Status realtime
                    </div>
                </div>

            </section>

            <!-- LOGIN FORM -->
            <section class="
          mx-auto w-full max-w-[480px] min-w-0

          md:mx-0 md:max-w-none md:flex-1
        ">
                <LoginForm :error="loginError" :loading="isLoggingIn" @submit="handleLogin"
                    @clear-error="loginError = ''" />
            </section>

        </main>

        <!-- FOOTER -->
        <footer class="w-full border-t border-[var(--line)]">
            <div class="
          mx-auto flex w-full max-w-[1180px]
          flex-col items-center justify-center
          gap-2
          px-[var(--gutter-left)]
          py-[var(--space-4)]
          text-center
          text-[length:var(--text-xs)]
          text-[var(--ink-soft)]

          sm:flex-row sm:justify-between sm:text-left
        ">
                <span>
                    © {{ new Date().getFullYear() }} SmartCanteen
                </span>
            </div>
        </footer>

    </div>
</template>
