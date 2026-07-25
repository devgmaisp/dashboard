import { z } from 'zod'

const schema = z.object({
  email: z.string().email()
})

export default defineEventHandler(async (event) => {
  const body = schema.parse(await readBody(event))

  return await laravelFetch<{ message: string, code: string }>(event, '/api/v1/auth/forgot-password', {
    method: 'POST',
    body
  })
})
