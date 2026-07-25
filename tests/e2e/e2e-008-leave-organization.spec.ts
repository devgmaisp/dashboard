import { expect, loginViaUi, openFixtureAccount, requiredFixture, skipWithoutStack, test } from './helpers'

test.describe('E2E-008 saída voluntária', () => {
  skipWithoutStack()
  test('Membro sai da organização e volta à conta pessoal', async ({ page }) => {
    await loginViaUi(page, requiredFixture('E2E_LEAVER_EMAIL'), requiredFixture('E2E_LEAVER_PASSWORD'))
    const org = await openFixtureAccount(page, 'E2E_LEAVER_ORG_SLUG', '/integrantes')
    await page.getByTestId('leave-account').click()
    await expect(page).toHaveURL(/\/accounts\/(?!.*org)/)
    await page.goto('/accounts')
    await expect(page.getByTestId(`account-card-${org}`)).toHaveCount(0)
  })
})
