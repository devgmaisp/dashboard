import { z } from 'zod'

const schema = z.object({
  id: z.string().min(1),
  hash: z.string().min(1),
  expires: z.string().min(1),
  signature: z.string().min(1)
})

/**
 * Relay a signed verification link opened in the Nuxt app to the Laravel
 * verification endpoint, so the customer never sees a raw JSON API response.
 */
export default defineEventHandler(async (event) => {
  const { id, hash, expires, signature } = schema.parse(await readBody(event))

  return await laravelFetch<{ message: string, code: string, verified?: boolean }>(
    event,
    `/api/v1/auth/email/verify/${encodeURIComponent(id)}/${encodeURIComponent(hash)}`,
    { method: 'GET', query: { expires, signature } }
  )
})
