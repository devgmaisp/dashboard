import { expect, loginViaUi, requiredFixture, skipWithoutStack, startCheckout, test } from './helpers'

test.describe('E2E-019 checkout boleto', () => {
  skipWithoutStack()
  test('explica o prazo e não antecipa ativação', async ({ page }) => {
    await loginViaUi(page, requiredFixture('E2E_BOLETO_EMAIL'), requiredFixture('E2E_BOLETO_PASSWORD'))
    await startCheckout(page, 'E2E_BOLETO_SLUG', 'boleto')
    await expect(page.getByTestId('boleto-delay')).toContainText('três dias úteis')
    await expect(page.getByTestId('checkout-pending')).toContainText('não ativa')
  })
})
