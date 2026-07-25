import type { AuthSession, IdentityPayload } from '#shared/types/api'

/**
 * The only identity endpoint the browser talks to. It answers with the
 * token-free projection of `/api/v1/auth/me`.
 */
export default defineEventHandler(async (event): Promise<AuthSession> => {
  const token = await readSessionToken(event)

  if (!token) {
    return GUEST_SESSION
  }

  try {
    const payload = await laravelAuthedFetch<IdentityPayload>(event, '/api/v1/auth/me')

    return toAuthSession(stripSecrets(payload))
  } catch {
    await destroyAppSession(event)

    return GUEST_SESSION
  }
})
