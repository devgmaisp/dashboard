import { expect, loginViaUi, requiredFixture, skipWithoutStack, test } from './helpers'

test.describe('E2E-002 entrada e saída', () => {
  skipWithoutStack()
  test('entra na conta pessoal e encerra o acesso', async ({ page }) => {
    await loginViaUi(page, requiredFixture('E2E_OWNER_EMAIL'), requiredFixture('E2E_OWNER_PASSWORD'))
    await expect(page.getByTestId('account-context')).toBeVisible()
    await page.getByTestId('user-menu').click()
    await page.getByTestId('logout-button').click()
    await page.goto('/accounts')
    await expect(page).toHaveURL(/auth\/login/)
  })
})
