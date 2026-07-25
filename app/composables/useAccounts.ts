import type { ApiAccount, ApiEnvelope } from '#shared/types/api'

export function useAccounts() {
  const { session, accounts } = useAuth()
  const api = useApi()
  const route = useRoute()

  const currentSlug = computed(() => {
    const slug = route.params.account

    return typeof slug === 'string' && slug !== '' ? slug : null
  })

  const currentAccount = computed<ApiAccount | null>(() => {
    if (!currentSlug.value) {
      return null
    }

    return accounts.value.find(account => account.slug === currentSlug.value) ?? null
  })

  const personalAccount = computed<ApiAccount | null>(
    () => accounts.value.find(account => account.is_personal) ?? null
  )

  const organizationAccounts = computed(() => accounts.value.filter(account => !account.is_personal))

  /**
   * Where a signed-in customer should land when no account is in the URL.
   */
  const landingAccount = computed<ApiAccount | null>(
    () => session.value.currentAccount ?? personalAccount.value ?? accounts.value[0] ?? null
  )

  function accountPath(slug: string, suffix = ''): string {
    return `/accounts/${slug}${suffix}`
  }

  async function createOrganization(name: string): Promise<ApiAccount> {
    const response = await api.post<ApiEnvelope<ApiAccount>>('accounts', { name })

    return response.data
  }

  async function leave(slug: string): Promise<void> {
    await api.post(`accounts/${slug}/leave`)
  }

  return {
    accounts,
    currentSlug,
    currentAccount,
    personalAccount,
    organizationAccounts,
    landingAccount,
    accountPath,
    createOrganization,
    leave
  }
}
