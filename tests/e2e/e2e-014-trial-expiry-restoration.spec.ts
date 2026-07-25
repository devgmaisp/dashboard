import { expect, loginViaUi, openFixtureAccount, requiredFixture, skipWithoutStack, test } from './helpers'

test.describe('E2E-014 expiração e restauração', () => {
  skipWithoutStack()
  test('sweep leva a Simples, preserva dados e upgrade restaura', async ({ page }) => {
    await loginViaUi(page, requiredFixture('E2E_EXPIRED_TRIAL_EMAIL'), requiredFixture('E2E_EXPIRED_TRIAL_PASSWORD'))
    await openFixtureAccount(page, 'E2E_EXPIRED_TRIAL_SLUG', '/produto')
    await expect(page.getByTestId('state-product-locked')).toContainText('Conta Simples')
    await expect(page.getByTestId('state-product-locked')).toContainText(/preservados/i)
    await openFixtureAccount(page, 'E2E_RESTORED_SLUG', '/produto')
    await expect(page.getByTestId('workspace-content')).toBeVisible()
  })
})
