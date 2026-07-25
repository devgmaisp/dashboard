import { expect, invokeControl, loginViaUi, openFixtureAccount, requiredFixture, skipWithoutStack, startCheckout, test } from './helpers'

test.describe('E2E-017 cartão e confirmação', () => {
  skipWithoutStack()
  test('permanece pendente até webhook pago e então ativa', async ({ page }) => {
    await loginViaUi(page, requiredFixture('E2E_CARD_EMAIL'), requiredFixture('E2E_CARD_PASSWORD'))
    await startCheckout(page, 'E2E_CARD_SLUG', 'credit_card')
    await expect(page.getByTestId('checkout-pending')).toBeVisible()
    await invokeControl('webhooks/payment-confirmed', { account: requiredFixture('E2E_CARD_SLUG') })
    await openFixtureAccount(page, 'E2E_CARD_SLUG')
    await expect(page.getByTestId('state-pending-payment')).toHaveCount(0)
    await expect(page.getByTestId('overview-plan-card')).toContainText('Pagante')
  })
})
