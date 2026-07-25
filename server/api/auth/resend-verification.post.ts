export default defineEventHandler(async (event) => {
  return await laravelAuthedFetch<{ message: string, code: string }>(event, '/api/v1/auth/email/verification-notification', {
    method: 'POST'
  })
})
