import { test } from '@playwright/test'

/** E2E-033 — trial extension journey. */
test.describe('E2E-033 Trial extension', () => {
  test.skip(!process.env.E2E_BASE_URL, 'Requires Compose E2E stack')
  test('placeholder', async () => {})
})
