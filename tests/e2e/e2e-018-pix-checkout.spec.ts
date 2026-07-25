import { expect, invokeControl, loginViaUi, openFixtureAccount, requiredFixture, skipWithoutStack, startCheckout, test } from './helpers'

test.describe('E2E-018 checkout Pix', () => {
  skipWithoutStack()
  test('mostra cobrança pendente e ativa apenas após confirmação', async ({ page }) => {
    await loginViaUi(page, requiredFixture('E2E_PIX_EMAIL'), requiredFixture('E2E_PIX_PASSWORD'))
    await startCheckout(page, 'E2E_PIX_SLUG', 'pix')
    await expect(page.getByTestId('checkout-pending')).toBeVisible()
    await invokeControl('webhooks/payment-confirmed', { account: requiredFixture('E2E_PIX_SLUG'), method: 'pix' })
    await openFixtureAccount(page, 'E2E_PIX_SLUG')
    await expect(page.getByTestId('overview-plan-card')).toContainText('Pagante')
  })
})
