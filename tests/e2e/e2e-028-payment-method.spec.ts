import { expect, loginViaUi, openFixtureAccount, requiredFixture, skipWithoutStack, test } from './helpers'

test.describe('E2E-028 troca de forma de pagamento', () => {
  skipWithoutStack()
  test('substitui a forma e mostra a nova opção', async ({ page }) => {
    await loginViaUi(page, requiredFixture('E2E_PAYMENT_METHOD_EMAIL'), requiredFixture('E2E_PAYMENT_METHOD_PASSWORD'))
    await openFixtureAccount(page, 'E2E_PAYMENT_METHOD_SLUG', '/faturamento')
    await page.getByTestId('payment-method').click()
    await page.getByRole('option', { name: 'Pix' }).click()
    await page.getByTestId('payment-method-submit').click()
    await expect(page.getByTestId('billing-notice')).toContainText(/forma|ciclo/i)
    await expect(page.getByTestId('payment-method')).toContainText('Pix')
  })
})
