import type { ApiEnvelope, CustomRole, EntitlementSnapshot } from '#shared/types/api'

function emptySnapshot(): EntitlementSnapshot {
  return {
    plan_code: 'simples',
    access_mode: 'product_locked',
    capabilities: {},
    quotas: {},
    version: 0,
    meta: {},
    trial: { ends_at: null, days_remaining: null, is_trialing: false, show_checkout_cta: false }
  }
}

/**
 * Single hub for role, entitlement, quota and access-mode presentation.
 * Nothing here authorizes anything — Laravel still enforces every rule.
 */
export function useEntitlements() {
  const api = useApi()
  const { currentAccount, currentSlug } = useAccounts()
  const snapshots = useState<Record<string, EntitlementSnapshot>>('entitlements:snapshots', () => ({}))
  const customRoles = useState<Record<string, CustomRole[]>>('entitlements:custom-roles', () => ({}))

  async function load(slug: string): Promise<void> {
    const [snapshot, roles] = await Promise.all([
      api.get<ApiEnvelope<EntitlementSnapshot>>(`accounts/${slug}/entitlements`),
      api.get<ApiEnvelope<CustomRole[]>>(`accounts/${slug}/roles`).catch(() => ({ data: [] as CustomRole[] }))
    ])

    snapshots.value = { ...snapshots.value, [slug]: snapshot.data }
    customRoles.value = { ...customRoles.value, [slug]: roles.data ?? [] }
  }

  async function refresh(): Promise<void> {
    if (currentSlug.value) {
      await load(currentSlug.value)
    }
  }

  const snapshot = computed<EntitlementSnapshot>(
    () => (currentSlug.value ? snapshots.value[currentSlug.value] : undefined) ?? emptySnapshot()
  )

  const roles = computed<CustomRole[]>(() => (currentSlug.value ? customRoles.value[currentSlug.value] : undefined) ?? [])

  const role = computed(() => currentAccount.value?.role ?? null)

  const rolePermissions = computed(() => permissionsForRole(
    role.value,
    roles.value.find(candidate => candidate.name === role.value)?.permissions
  ))

  const accessMode = computed(() => snapshot.value.access_mode)
  const isReadOnly = computed(() => accessMode.value === 'read_only')
  const isProductLocked = computed(() => accessMode.value === 'product_locked')
  const isTrialing = computed(() => snapshot.value.trial.is_trialing)
  const trialDaysRemaining = computed(() => snapshot.value.trial.days_remaining ?? daysUntil(snapshot.value.trial.ends_at))
  const isOwner = computed(() => role.value === 'owner')

  /** Does the member's role allow this action, ignoring plan and access mode? */
  function roleAllows(permission: string): boolean {
    return rolePermissions.value.includes(permission)
  }

  /** Does the plan include this capability? */
  function planAllows(capability: string): boolean {
    return snapshot.value.capabilities[capability] === true
  }

  /**
   * Full client-side gate: the role permits it, the plan includes it, and the
   * account is not in a read-only access mode.
   */
  function can(permission: string, capability?: string): boolean {
    if (!roleAllows(permission)) {
      return false
    }

    if (capability && !planAllows(capability)) {
      return false
    }

    return !isReadOnly.value
  }

  function quota(key: string): number | null {
    return snapshot.value.quotas[key] ?? null
  }

  return {
    snapshot,
    roles,
    role,
    rolePermissions,
    accessMode,
    isReadOnly,
    isProductLocked,
    isTrialing,
    trialDaysRemaining,
    isOwner,
    planCode: computed(() => snapshot.value.plan_code),
    capabilities: computed(() => snapshot.value.capabilities),
    quotas: computed(() => snapshot.value.quotas),
    roleAllows,
    planAllows,
    can,
    quota,
    load,
    refresh
  }
}
