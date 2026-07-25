import { z } from 'zod'
import type { AuthSession, IdentityPayload } from '#shared/types/api'

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
})

export default defineEventHandler(async (event): Promise<AuthSession> => {
  const body = schema.parse(await readBody(event))

  const payload = await laravelFetch<IdentityPayload & { token?: string }>(event, '/api/v1/auth/login', {
    method: 'POST',
    body: { ...body, device_name: 'nuxt-web' }
  })

  return await establishSession(event, payload)
})
