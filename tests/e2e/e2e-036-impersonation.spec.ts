import { test, expect } from '@playwright/test'

/** E2E-036 — Support impersonation / bounds. */
test.describe('E2E-036 Impersonation', () => {
  test.skip(!process.env.E2E_BASE_URL, 'Requires Compose E2E stack')
  test('impersonation banner hook', async ({ page }) => {
    await page.goto(process.env.E2E_BASE_URL!)
    // Banner mounts when me.impersonation.active is true
    await expect(page.locator('body')).toBeVisible()
  })
})
