import { expect, invokeControl, loginViaUi, openFixtureAccount, requiredFixture, skipWithoutStack, test } from './helpers'

test.describe('E2E-022 downgrade agendado', () => {
  skipWithoutStack()
  test('mantém Premium até o fim do período e então aplica Pagante', async ({ page }) => {
    await loginViaUi(page, requiredFixture('E2E_DOWNGRADE_EMAIL'), requiredFixture('E2E_DOWNGRADE_PASSWORD'))
    await openFixtureAccount(page, 'E2E_DOWNGRADE_SLUG', '/faturamento/planos')
    await page.getByTestId('select-plan-pagante').click()
    await page.getByTestId('checkout-submit').click()
    await expect(page.getByTestId('plans-notice')).toContainText(/fim|agendad/i)
    await openFixtureAccount(page, 'E2E_DOWNGRADE_SLUG')
    await expect(page.getByTestId('overview-plan-card')).toContainText('Premium')
    await invokeControl('lifecycle/period-end', { account: requiredFixture('E2E_DOWNGRADE_SLUG') })
    await page.reload()
    await expect(page.getByTestId('overview-plan-card')).toContainText('Pagante')
  })
})
