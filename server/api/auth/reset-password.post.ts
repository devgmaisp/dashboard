import { z } from 'zod'

const schema = z.object({
  token: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(1),
  password_confirmation: z.string().min(1)
})

export default defineEventHandler(async (event) => {
  const body = schema.parse(await readBody(event))

  const result = await laravelFetch<{ message: string, code: string }>(event, '/api/v1/auth/reset-password', {
    method: 'POST',
    body
  })

  // Laravel revokes every token on reset; drop the local session so the old one cannot linger.
  await destroyAppSession(event)

  return result
})
