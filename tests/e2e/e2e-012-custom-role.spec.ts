import { expect, loginViaUi, openFixtureAccount, requiredFixture, skipWithoutStack, test } from './helpers'

test.describe('E2E-012 função personalizada Premium', () => {
  skipWithoutStack()
  test('Proprietário cria função e pode selecioná-la para integrantes', async ({ page }) => {
    await loginViaUi(page, requiredFixture('E2E_OWNER_EMAIL'), requiredFixture('E2E_OWNER_PASSWORD'))
    await openFixtureAccount(page, 'E2E_PREMIUM_SLUG', '/funcoes')
    const name = `Revisor ${Date.now()}`
    await page.getByTestId('custom-role-name').fill(name)
    await page.getByTestId('custom-role-submit').click()
    await expect(page.getByTestId('custom-role-list')).toContainText(name)
    await page.goto(`/accounts/${requiredFixture('E2E_PREMIUM_SLUG')}/integrantes`)
    await page.getByTestId('invite-role').click()
    await expect(page.getByRole('option', { name })).toBeVisible()
  })
})
