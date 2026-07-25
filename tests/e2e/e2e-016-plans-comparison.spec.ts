import { expect, loginViaUi, openFixtureAccount, requiredFixture, skipWithoutStack, test } from './helpers'

test.describe('E2E-016 comparação de planos', () => {
  skipWithoutStack()
  test('mostra três níveis em BRL e inicia escolha de Pagante', async ({ page }) => {
    await loginViaUi(page, requiredFixture('E2E_OWNER_EMAIL'), requiredFixture('E2E_OWNER_PASSWORD'))
    await openFixtureAccount(page, 'E2E_SIMPLE_SLUG', '/faturamento/planos')
    await expect(page.getByTestId('plans-grid').locator('[data-testid^="plan-"]')).toHaveCount(3)
    await expect(page.getByTestId('plans-grid')).toContainText('R$')
    await page.getByTestId('select-plan-pagante').click()
    await expect(page.getByTestId('checkout-form')).toBeVisible()
  })
})
