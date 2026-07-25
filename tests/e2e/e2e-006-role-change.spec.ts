import { expect, loginViaUi, openFixtureAccount, requiredFixture, skipWithoutStack, test } from './helpers'

test.describe('E2E-006 alteração de função', () => {
  skipWithoutStack()
  test('função nova aparece e governa a próxima ação', async ({ page }) => {
    const memberId = requiredFixture('E2E_MEMBER_ID')
    await loginViaUi(page, requiredFixture('E2E_OWNER_EMAIL'), requiredFixture('E2E_OWNER_PASSWORD'))
    await openFixtureAccount(page, 'E2E_ORG_SLUG', '/integrantes')
    await page.getByTestId(`member-role-${memberId}`).click()
    await page.getByRole('option', { name: 'Visualizador' }).click()
    await expect(page.getByText('Função atualizada.')).toBeVisible()
    await page.getByTestId('user-menu').click()
    await page.getByTestId('logout-button').click()
    await loginViaUi(page, requiredFixture('E2E_MEMBER_EMAIL'), requiredFixture('E2E_MEMBER_PASSWORD'))
    await openFixtureAccount(page, 'E2E_ORG_SLUG', '/integrantes')
    await expect(page.getByTestId('members-read-only')).toBeVisible()
  })
})
