import type { H3Event } from 'h3'

/**
 * Everything the browser is allowed to hold is a sealed, httpOnly cookie.
 * The Sanctum bearer token only ever exists inside this server-side session.
 */
export interface AppSessionData {
  token?: string
  userId?: number
  email?: string
}

export function useAppSession(event: H3Event) {
  const config = useRuntimeConfig(event)

  return useSession<AppSessionData>(event, {
    name: config.sessionName,
    password: config.sessionPassword,
    maxAge: config.sessionMaxAge,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: config.sessionCookieSecure,
      path: '/'
    }
  })
}

export async function readSessionToken(event: H3Event): Promise<string | null> {
  const session = await useAppSession(event)

  return session.data.token ?? null
}

export async function writeSessionToken(event: H3Event, token: string, identity: { userId?: number, email?: string } = {}): Promise<void> {
  const session = await useAppSession(event)

  await session.clear()
  await session.update({ token, userId: identity.userId, email: identity.email })
}

export async function destroyAppSession(event: H3Event): Promise<void> {
  const session = await useAppSession(event)

  await session.clear()
}
