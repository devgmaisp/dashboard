/**
 * Authenticated boundary to Laravel `/api/v1`. The browser calls this proxy;
 * only the Nuxt server ever sees the Sanctum bearer token.
 *
 * Identity endpoints that mint or revoke tokens are deliberately unreachable
 * here — they live under `/api/auth/*` where the token is captured server-side.
 */
const TOKEN_BEARING_PATHS = [
  'auth/login',
  'auth/register',
  'auth/logout',
  'auth/forgot-password',
  'auth/reset-password',
  'auth/email/verify'
]

export default defineEventHandler(async (event) => {
  const path = (getRouterParam(event, 'path') || '').replace(/^\/+/, '')

  if (path === '' || path.includes('..')) {
    throw createError({
      statusCode: 404,
      data: { message: 'Recurso não encontrado.', code: 'not_found' }
    })
  }

  if (TOKEN_BEARING_PATHS.some(blocked => path === blocked || path.startsWith(`${blocked}/`))) {
    throw createError({
      statusCode: 404,
      data: { message: 'Recurso não encontrado.', code: 'not_found' }
    })
  }

  const method = event.method.toUpperCase()
  const body = ['GET', 'HEAD', 'DELETE'].includes(method) ? undefined : await readBody(event).catch(() => undefined)

  const response = await laravelAuthedFetch<unknown>(event, `/api/v1/${path}`, {
    method,
    query: getQuery(event) as Record<string, unknown>,
    body
  })

  return stripSecrets(response)
})
