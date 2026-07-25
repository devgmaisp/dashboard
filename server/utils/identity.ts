import type { H3Event } from 'h3'
import type { AuthSession, IdentityPayload } from '#shared/types/api'

export const GUEST_SESSION: AuthSession = {
  authenticated: false,
  user: null,
  accounts: [],
  currentAccount: null,
  verificationRequired: false,
  requiresAccountRecovery: false,
  recoverableAccounts: []
}

export function toAuthSession(payload: IdentityPayload): AuthSession {
  return {
    authenticated: true,
    user: payload.user ?? null,
    accounts: payload.accounts ?? [],
    currentAccount: payload.current_account ?? null,
    verificationRequired: Boolean(payload.verification_required),
    requiresAccountRecovery: Boolean(payload.requires_account_recovery),
    recoverableAccounts: payload.recoverable_accounts ?? []
  }
}

/**
 * Persist the freshly issued bearer token server-side and answer with the
 * token-free session projection the browser is allowed to see.
 */
export async function establishSession(event: H3Event, payload: IdentityPayload & { token?: string }): Promise<AuthSession> {
  if (payload.token) {
    await writeSessionToken(event, payload.token, {
      userId: payload.user?.id,
      email: payload.user?.email
    })
  }

  return toAuthSession(stripSecrets(payload))
}
