import { z } from 'zod'
import type { AuthSession, IdentityPayload } from '#shared/types/api'

const schema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(1),
  password_confirmation: z.string().min(1)
})

export default defineEventHandler(async (event): Promise<AuthSession & { message?: string }> => {
  const body = schema.parse(await readBody(event))

  const payload = await laravelFetch<IdentityPayload & { token?: string }>(event, '/api/v1/auth/register', {
    method: 'POST',
    body
  })

  const session = await establishSession(event, payload)

  return { ...session, message: payload.message }
})
