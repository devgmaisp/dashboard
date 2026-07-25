import { expect, loginViaUi, openFixtureAccount, requiredFixture, skipWithoutStack, test } from './helpers'

test.describe('E2E-027 histórico de cobranças', () => {
  skipWithoutStack()
  test('Proprietário vê valores, datas e estados', async ({ page }) => {
    await loginViaUi(page, requiredFixture('E2E_BILLING_EMAIL'), requiredFixture('E2E_BILLING_PASSWORD'))
    await openFixtureAccount(page, 'E2E_BILLING_SLUG', '/faturamento')
    await expect(page.getByTestId('billing-history')).toBeVisible()
    await expect(page.getByTestId('billing-history')).toContainText('R$')
    await expect(page.getByTestId('billing-history')).toContainText(/Pago|Pendente|Em atraso/)
  })
})
