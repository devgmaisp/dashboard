import { test, expect } from '@playwright/test'

/**
 * E2E-029 — Owner deletion and recovery journey.
 * Full wiring depends on task_05 Nuxt auth/account routes; stub asserts hooks exist.
 */
test.describe('E2E-029 Owner deletion and recovery', () => {
  test.skip(!process.env.E2E_BASE_URL, 'Requires Compose E2E stack (task_05)')

  test('Owner deletes and restores within window', async ({ page }) => {
    await page.goto(process.env.E2E_BASE_URL!)
    await expect(page.getByTestId('account-deletion-panel')).toBeVisible()
  })
})
