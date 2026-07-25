import { expect, loginViaUi, openFixtureAccount, requiredFixture, skipWithoutStack, test } from './helpers'

test.describe('E2E-010 recusa por função', () => {
  skipWithoutStack()
  test('Membro recebe recusa que indica Proprietário', async ({ page }) => {
    await loginViaUi(page, requiredFixture('E2E_MEMBER_EMAIL'), requiredFixture('E2E_MEMBER_PASSWORD'))
    await openFixtureAccount(page, 'E2E_ORG_SLUG', '/faturamento')
    await expect(page.getByTestId('billing-role-denied')).toContainText('Proprietário')
    await expect(page.getByTestId('billing-history')).toHaveCount(0)
  })
})
