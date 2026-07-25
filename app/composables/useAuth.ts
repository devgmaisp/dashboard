import type { AuthSession } from '#shared/types/api'

function guestSession(): AuthSession {
  return {
    authenticated: false,
    user: null,
    accounts: [],
    currentAccount: null,
    verificationRequired: false,
    requiresAccountRecovery: false,
    recoverableAccounts: []
  }
}

export function useAuth() {
  const session = useState<AuthSession>('auth:session', guestSession)
  const loaded = useState<boolean>('auth:session-loaded', () => false)
  const fetcher = useRequestFetch()

  async function refresh(): Promise<AuthSession> {
    session.value = await fetcher<AuthSession>('/api/auth/session')
    loaded.value = true

    return session.value
  }

  async function ensureLoaded(): Promise<AuthSession> {
    if (loaded.value) {
      return session.value
    }

    return await refresh()
  }

  async function login(credentials: { email: string, password: string }): Promise<AuthSession> {
    session.value = await $fetch<AuthSession>('/api/auth/login', { method: 'POST', body: credentials })
    loaded.value = true

    return session.value
  }

  async function register(input: { name: string, email: string, password: string, password_confirmation: string }): Promise<AuthSession> {
    session.value = await $fetch<AuthSession>('/api/auth/register', { method: 'POST', body: input })
    loaded.value = true

    return session.value
  }

  async function logout(): Promise<void> {
    await $fetch('/api/auth/logout', { method: 'POST' })
    session.value = guestSession()
    loaded.value = true
  }

  async function resendVerification(): Promise<{ message: string }> {
    return await $fetch<{ message: string }>('/api/auth/resend-verification', { method: 'POST' })
  }

  return {
    session,
    user: computed(() => session.value.user),
    accounts: computed(() => session.value.accounts),
    isAuthenticated: computed(() => session.value.authenticated),
    isVerified: computed(() => Boolean(session.value.user?.email_verified)),
    verificationRequired: computed(() => session.value.verificationRequired),
    recoverableAccounts: computed(() => session.value.recoverableAccounts),
    ensureLoaded,
    refresh,
    login,
    register,
    logout,
    resendVerification
  }
}
