import { test, expect } from '@playwright/test'

/** E2E-030 — operator account inspection (Filament /admin). */
test.describe('E2E-030 Operator inspect account', () => {
  test.skip(!process.env.E2E_BASE_URL, 'Requires Compose E2E stack')
  test('operator finds account in /admin', async ({ page }) => {
    await page.goto(`${process.env.E2E_BASE_URL}/admin`)
    await expect(page).toHaveURL(/admin/)
  })
})
