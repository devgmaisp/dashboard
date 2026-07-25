import { expect, loginViaUi, openFixtureAccount, requiredFixture, skipWithoutStack, test } from './helpers'

test.describe('E2E-011 bloqueio de plano', () => {
  skipWithoutStack()
  test('Conta Simples preserva dados e aponta para Pagante', async ({ page }) => {
    await loginViaUi(page, requiredFixture('E2E_OWNER_EMAIL'), requiredFixture('E2E_OWNER_PASSWORD'))
    await openFixtureAccount(page, 'E2E_SIMPLE_SLUG', '/produto')
    await expect(page.getByTestId('workspace-plan-locked')).toContainText('Pagante')
    await expect(page.getByTestId('state-product-locked')).toContainText(/preservados/i)
    await expect(page.getByTestId('workspace-plan-locked-upgrade')).toBeVisible()
  })
})
