import { expect, loginViaUi, requiredFixture, skipWithoutStack, test } from './helpers'

test.describe('E2E-015 segunda conta', () => {
  skipWithoutStack()
  test('avisa que uma nova organização começa na Conta Simples', async ({ page }) => {
    await loginViaUi(page, requiredFixture('E2E_TRIAL_CONSUMED_EMAIL'), requiredFixture('E2E_TRIAL_CONSUMED_PASSWORD'))
    await page.goto('/accounts/nova')
    await expect(page.getByTestId('trial-consumed-notice')).toContainText('Conta Simples')
    await page.getByTestId('create-account-name').fill(`Segunda conta ${Date.now()}`)
    await page.getByTestId('create-account-submit').click()
    await expect(page.getByTestId('overview-plan-card')).toContainText('Conta Simples')
  })
})
