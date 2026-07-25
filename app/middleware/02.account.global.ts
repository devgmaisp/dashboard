/**
 * Resolves the path-scoped Account context before any account screen renders,
 * so role, plan and access-mode presentation is never a frame behind.
 */
export default defineNuxtRouteMiddleware(async (to) => {
  const slug = typeof to.params.account === 'string' ? to.params.account : null

  if (!slug) {
    return
  }

  const { session } = useAuth()

  if (!session.value.authenticated) {
    return
  }

  const membership = session.value.accounts.find(account => account.slug === slug)

  if (!membership) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Conta não encontrada',
      data: { message: 'Esta conta não existe ou você não faz parte dela.', code: 'account_not_found' },
      fatal: true
    })
  }

  const { load } = useEntitlements()

  try {
    await load(slug)
  } catch (error) {
    const failure = apiError(error)

    if (failure.status === 404) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Conta não encontrada',
        data: { message: 'Esta conta não existe ou você não faz parte dela.', code: 'account_not_found' },
        fatal: true
      })
    }
  }
})
