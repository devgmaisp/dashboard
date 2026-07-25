import { expect, invokeControl, loginViaUi, openFixtureAccount, requiredFixture, skipWithoutStack, startCheckout, test } from './helpers'

test.describe('E2E-020 identificação do pagador', () => {
  skipWithoutStack()
  test('coleta CPF no primeiro checkout e reutiliza no próximo', async ({ page }) => {
    await loginViaUi(page, requiredFixture('E2E_PAYER_EMAIL'), requiredFixture('E2E_PAYER_PASSWORD'))
    await startCheckout(page, 'E2E_PAYER_SLUG', 'credit_card')
    await expect(page.getByTestId('checkout-pending')).toBeVisible()
    await invokeControl('webhooks/payment-confirmed', { account: requiredFixture('E2E_PAYER_SLUG') })
    await openFixtureAccount(page, 'E2E_PAYER_SLUG', '/faturamento/planos')
    await page.getByTestId('select-plan-premium').click()
    await expect(page.getByTestId('payer-reused')).toBeVisible()
    await expect(page.getByTestId('checkout-payer')).toHaveCount(0)
  })
})
