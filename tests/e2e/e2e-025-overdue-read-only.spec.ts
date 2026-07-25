import { expect, loginViaUi, openFixtureAccount, requiredFixture, skipWithoutStack, test } from './helpers'

test.describe('E2E-025 atraso em somente leitura', () => {
  skipWithoutStack()
  test('Membro consulta dados sem controles de alteração', async ({ page }) => {
    await loginViaUi(page, requiredFixture('E2E_OVERDUE_MEMBER_EMAIL'), requiredFixture('E2E_OVERDUE_MEMBER_PASSWORD'))
    await openFixtureAccount(page, 'E2E_OVERDUE_SLUG', '/produto')
    await expect(page.getByTestId('state-read-only')).toBeVisible()
    await expect(page.getByTestId('workspace-content')).toContainText('somente leitura')
    await expect(page.getByTestId('workspace-export')).toHaveCount(0)
  })
})
