export default defineEventHandler(async (event) => {
  const token = await readSessionToken(event)

  if (token) {
    try {
      await laravelAuthedFetch(event, '/api/v1/auth/logout', { method: 'POST' })
    } catch {
      // The token is being discarded either way; a failed revoke must not block sign-out.
    }
  }

  await destroyAppSession(event)

  return { message: 'Sessão encerrada.' }
})
