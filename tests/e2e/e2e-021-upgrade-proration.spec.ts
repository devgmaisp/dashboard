import { expect, loginViaUi, openFixtureAccount, requiredFixture, skipWithoutStack, test } from './helpers'

test.describe('E2E-021 upgrade proporcional', () => {
  skipWithoutStack()
  test('mostra proporcional antes de confirmar e aplica Premium', async ({ page }) => {
    await loginViaUi(page, requiredFixture('E2E_UPGRADE_EMAIL'), requiredFixture('E2E_UPGRADE_PASSWORD'))
    await openFixtureAccount(page, 'E2E_UPGRADE_SLUG', '/faturamento/planos')
    await page.getByTestId('select-plan-premium').click()
    await expect(page.getByTestId('proration-quote')).toContainText('R$')
    await page.getByTestId('checkout-submit').click()
    await expect(page.getByTestId('plans-notice')).toContainText(/proporcional/i)
    await openFixtureAccount(page, 'E2E_UPGRADE_SLUG')
    await expect(page.getByTestId('overview-plan-card')).toContainText('Premium')
  })
})
