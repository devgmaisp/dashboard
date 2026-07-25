import { expect, invokeControl, loginViaUi, openFixtureAccount, requiredFixture, skipWithoutStack, test } from './helpers'

test.describe('E2E-026 fallback e restauração', () => {
  skipWithoutStack()
  test('15 dias levam a Simples e pagamento restaura o plano', async ({ page }) => {
    await loginViaUi(page, requiredFixture('E2E_DUNNING_EMAIL'), requiredFixture('E2E_DUNNING_PASSWORD'))
    await invokeControl('lifecycle/advance-unpaid', { account: requiredFixture('E2E_DUNNING_SLUG'), days: 15 })
    await openFixtureAccount(page, 'E2E_DUNNING_SLUG')
    await expect(page.getByTestId('overview-plan-card')).toContainText('Conta Simples')
    await expect(page.getByTestId('state-product-locked')).toContainText(/preservados/i)
    await invokeControl('webhooks/overdue-payment-confirmed', { account: requiredFixture('E2E_DUNNING_SLUG') })
    await page.reload()
    await expect(page.getByTestId('overview-plan-card')).toContainText(/Pagante/)
  })
})
