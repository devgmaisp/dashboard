import { expect, loginViaUi, openFixtureAccount, requiredFixture, skipWithoutStack, test } from './helpers'

test.describe('E2E-009 Visualizador', () => {
  skipWithoutStack()
  test('vê pessoas sem controles de mutação', async ({ page }) => {
    await loginViaUi(page, requiredFixture('E2E_VIEWER_EMAIL'), requiredFixture('E2E_VIEWER_PASSWORD'))
    await openFixtureAccount(page, 'E2E_VIEWER_ORG_SLUG', '/integrantes')
    await expect(page.getByTestId('members-read-only')).toBeVisible()
    await expect(page.getByTestId('invite-form')).toHaveCount(0)
    await expect(page.getByTestId('members-list').getByRole('button', { name: /remover/i })).toHaveCount(0)
  })
})
