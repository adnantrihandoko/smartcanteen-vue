
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { demoAccounts } from '../data/demoAccounts'
import { roles } from '../data/navigation'

const STORAGE_KEY = 'smartcanteen.auth.session.v1'

// Data user yang disimpan tidak mencakup password.
function getSafeUser(account, loggedInAt = new Date().toISOString()) {
  return {
    id: account.id,
    email: account.email,
    displayName: account.displayName,
    role: account.role,
    isDemo: true,
    loggedInAt,
  }
}

// Memulihkan session ketika halaman dibuka atau di-refresh.
function readSession() {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY)

    if (!saved) return null

    const session = JSON.parse(saved)

    const account = demoAccounts.find(
      (item) => item.id === session?.id
    )

    if (!account) {
      sessionStorage.removeItem(STORAGE_KEY)
      return null
    }

    return getSafeUser(account, session.loggedInAt)
  } catch {
    try {
      sessionStorage.removeItem(STORAGE_KEY)
    } catch {
      // Storage mungkin tidak tersedia.
    }

    return null
  }
}

function writeSession(user) {
  try {
    if (user) {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(user)
      )
    } else {
      sessionStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    // Aplikasi tetap dapat berjalan selama sesi aktif.
  }
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref(readSession())

  const isSignedIn = computed(() =>
    Boolean(user.value?.id && user.value?.role)
  )

  const homePath = computed(() =>
    roles.find((role) => role.id === user.value?.role)?.home ?? '/'
  )

  // Validasi email, role, dan password.
  function login(email, password, selectedRole) {
    const normalizedEmail = String(email ?? '')
      .trim()
      .toLowerCase()

    const account = demoAccounts.find(
      (item) => item.email === normalizedEmail
    )

    // Akun tidak terdaftar.
    if (!account) {
      return {
        ok: false,
        message: 'Akun tidak ditemukan. Periksa kembali email yang dimasukkan.',
      }
    }

    // Role yang dipilih tidak sesuai.
    if (account.role !== selectedRole) {
      const expectedRole = roles.find(
        (role) => role.id === account.role
      )?.label ?? account.role

      return {
        ok: false,
        message: `Email ini terdaftar sebagai ${expectedRole}. Pilih chip ${expectedRole} untuk melanjutkan.`,
      }
    }

    // Password salah.
    if (String(password ?? '') !== account.password) {
      return {
        ok: false,
        message: 'Kata sandi salah. Periksa kembali password akun.',
      }
    }

    // Login berhasil.
    user.value = getSafeUser(account)

    writeSession(user.value)

    return {
      ok: true,
      user: user.value,
    }
  }

  function signOut() {
    user.value = null
    writeSession(null)
  }

  return {
    user,
    isSignedIn,
    homePath,
    login,
    signOut,
  }
})
