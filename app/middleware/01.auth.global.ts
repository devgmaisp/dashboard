/**
 * Public routes. Everything else requires a Nuxt session backed by a
 * server-held Sanctum token.
 */
const PUBLIC_ROUTES = [
  '/auth/login',
  '/auth/register',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/auth/verify-email'
]

/** Signed-in routes that must stay reachable before the address is verified. */
const UNVERIFIED_ROUTES = ['/auth/verify-email', '/auth/pending-verification']

function isPublic(path: string): boolean {
  return PUBLIC_ROUTES.some(route => path === route || path.startsWith(`${route}/`))
}

export default defineNuxtRouteMiddleware(async (to) => {
  const { ensureLoaded, session } = useAuth()

  await ensureLoaded()

  const authenticated = session.value.authenticated

  if (!authenticated) {
    if (isPublic(to.path)) {
      return
    }

    // Preserve the deep-link intent so the customer resumes where they aimed.
    return navigateTo({
      path: '/auth/login',
      query: to.fullPath === '/' ? undefined : { redirect: to.fullPath }
    })
  }

  if (isPublic(to.path) && !UNVERIFIED_ROUTES.includes(to.path)) {
    return navigateTo('/')
  }

  const needsVerification = session.value.verificationRequired || session.value.user?.email_verified === false

  if (needsVerification && !UNVERIFIED_ROUTES.includes(to.path)) {
    return navigateTo({
      path: '/auth/pending-verification',
      query: to.fullPath === '/' ? undefined : { redirect: to.fullPath }
    })
  }
})
