import { expect, loginViaUi, openFixtureAccount, requiredFixture, skipWithoutStack, test } from './helpers'

test.describe('E2E-007 remoção de integrante', () => {
  skipWithoutStack()
  test('remove a pessoa e a organização deixa de estar disponível', async ({ page }) => {
    const memberId = requiredFixture('E2E_REMOVABLE_MEMBER_ID')
    await loginViaUi(page, requiredFixture('E2E_OWNER_EMAIL'), requiredFixture('E2E_OWNER_PASSWORD'))
    await openFixtureAccount(page, 'E2E_ORG_SLUG', '/integrantes')
    await page.getByTestId(`member-remove-${memberId}`).click()
    await expect(page.getByText('Integrante removido.')).toBeVisible()
    await page.getByTestId('user-menu').click()
    await page.getByTestId('logout-button').click()
    await loginViaUi(page, requiredFixture('E2E_REMOVABLE_EMAIL'), requiredFixture('E2E_REMOVABLE_PASSWORD'))
    await page.goto('/accounts')
    await expect(page.getByTestId(`account-card-${requiredFixture('E2E_ORG_SLUG')}`)).toHaveCount(0)
  })
})
