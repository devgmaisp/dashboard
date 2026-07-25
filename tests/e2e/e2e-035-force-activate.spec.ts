import { test } from '@playwright/test'

/** E2E-035 — force activation journey. */
test.describe('E2E-035 Force activation', () => {
  test.skip(!process.env.E2E_BASE_URL, 'Requires Compose E2E stack')
  test('placeholder', async () => {})
})
