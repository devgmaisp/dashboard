import { expect, loginViaUi, requiredFixture, skipWithoutStack, test } from './helpers'

test.describe('E2E-004 organização e seletor', () => {
  skipWithoutStack()
  test('cria organização e a mostra como Proprietário', async ({ page }) => {
    await loginViaUi(page, requiredFixture('E2E_OWNER_EMAIL'), requiredFixture('E2E_OWNER_PASSWORD'))
    await page.goto('/accounts/nova')
    const name = `Organização E2E ${Date.now()}`
    await page.getByTestId('create-account-name').fill(name)
    await page.getByTestId('create-account-submit').click()
    await expect(page.getByTestId('account-context')).toContainText(name)
    await page.getByTestId('account-switcher').click()
    await expect(page.getByText(name)).toBeVisible()
    await expect(page.getByText(/Organização.*Proprietário/)).toBeVisible()
  })
})
