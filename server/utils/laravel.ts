import type { H3Event } from 'h3'
import type { NitroFetchOptions } from 'nitropack'

/**
 * Keys Laravel may return that must never reach the browser.
 */
const SECRET_RESPONSE_KEYS = ['token', 'plain_text_token', 'access_token', 'api_token']

export interface LaravelRequestOptions {
  method?: string
  body?: unknown
  query?: Record<string, unknown>
  headers?: Record<string, string>
}

export function laravelBaseUrl(event: H3Event): string {
  return useRuntimeConfig(event).apiBaseUrl.replace(/\/+$/, '')
}

/**
 * Strip bearer material from any payload before it is handed back to the browser.
 */
export function stripSecrets<T>(payload: T): T {
  if (Array.isArray(payload)) {
    return payload.map(item => stripSecrets(item)) as T
  }

  if (payload && typeof payload === 'object') {
    const clone: Record<string, unknown> = { ...(payload as Record<string, unknown>) }

    for (const key of SECRET_RESPONSE_KEYS) {
      Reflect.deleteProperty(clone, key)
    }

    for (const key of Object.keys(clone)) {
      clone[key] = stripSecrets(clone[key])
    }

    return clone as T
  }

  return payload
}

interface FetchLikeError {
  status?: number
  statusCode?: number
  statusMessage?: string
  data?: unknown
}

/**
 * Re-throw a Laravel failure as an H3 error carrying the domain `message`/`code`
 * contract described by the TechSpec, without leaking transport internals.
 */
export function rethrowLaravelError(error: unknown): never {
  const failure = error as FetchLikeError
  const status = failure?.status ?? failure?.statusCode ?? 502
  const data = stripSecrets(failure?.data) as Record<string, unknown> | undefined

  throw createError({
    statusCode: status,
    statusMessage: typeof data?.message === 'string' ? data.message : (failure?.statusMessage || 'Erro na comunicação com o servidor.'),
    data: data ?? { message: 'Não foi possível concluir a operação. Tente novamente.', code: 'upstream_unavailable' }
  })
}

/**
 * Call Laravel without any identity attached (login, register, recovery).
 */
export async function laravelFetch<T>(event: H3Event, path: string, options: LaravelRequestOptions = {}): Promise<T> {
  const request: NitroFetchOptions<string> = {
    baseURL: laravelBaseUrl(event),
    method: options.method as NitroFetchOptions<string>['method'],
    body: options.body as Record<string, unknown> | undefined,
    query: options.query,
    headers: {
      'accept': 'application/json',
      'content-type': 'application/json',
      ...options.headers
    },
    retry: 0
  }

  try {
    return await $fetch<T>(path, request) as T
  } catch (error) {
    rethrowLaravelError(error)
  }
}

/**
 * Call Laravel with the session's bearer token. A rejected token drops the Nuxt
 * session so the browser is never left holding a stale identity.
 */
export async function laravelAuthedFetch<T>(event: H3Event, path: string, options: LaravelRequestOptions = {}): Promise<T> {
  const token = await readSessionToken(event)

  if (!token) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Sessão expirada.',
      data: { message: 'Sua sessão expirou. Entre novamente para continuar.', code: 'unauthenticated' }
    })
  }

  try {
    return await $fetch<T>(path, {
      baseURL: laravelBaseUrl(event),
      method: options.method as NitroFetchOptions<string>['method'],
      body: options.body as Record<string, unknown> | undefined,
      query: options.query,
      headers: {
        'accept': 'application/json',
        'content-type': 'application/json',
        'authorization': `Bearer ${token}`,
        ...options.headers
      },
      retry: 0
    }) as T
  } catch (error) {
    if ((error as FetchLikeError)?.status === 401 || (error as FetchLikeError)?.statusCode === 401) {
      await destroyAppSession(event)
    }

    rethrowLaravelError(error)
  }
}
