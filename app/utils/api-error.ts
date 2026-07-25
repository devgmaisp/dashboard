import type { ApiErrorBody } from '#shared/types/api'

export interface NormalizedApiError {
  status: number
  message: string
  code: string | null
  errors: Record<string, string[]>
  body: ApiErrorBody
}

interface RawError {
  status?: number
  statusCode?: number
  statusMessage?: string
  message?: string
  data?: unknown
}

/**
 * Nuxt wraps a server error as `{ statusCode, statusMessage, data }`; the domain
 * contract from Laravel (`message` + `code`) sits in the nested `data`.
 */
export function apiError(error: unknown): NormalizedApiError {
  const raw = (error ?? {}) as RawError
  const status = raw.status ?? raw.statusCode ?? 500
  const outer = (raw.data ?? {}) as Record<string, unknown>
  const body = ((outer.data ?? outer) || {}) as ApiErrorBody

  const message = body.message
    || (typeof outer.statusMessage === 'string' ? outer.statusMessage : undefined)
    || raw.statusMessage
    || 'Não foi possível concluir a operação. Tente novamente.'

  return {
    status,
    message,
    code: body.code ?? null,
    errors: body.errors ?? {},
    body
  }
}

export function firstFieldError(error: NormalizedApiError, field: string): string | undefined {
  return error.errors[field]?.[0]
}
