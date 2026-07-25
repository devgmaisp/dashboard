import { expect, invokeControl, loginViaUi, openFixtureAccount, requiredFixture, skipWithoutStack, test } from './helpers'

test.describe('E2E-023 cancelamento', () => {
  skipWithoutStack()
  test('informa data e ausência de reembolso antes da Conta Simples', async ({ page }) => {
    await loginViaUi(page, requiredFixture('E2E_CANCEL_EMAIL'), requiredFixture('E2E_CANCEL_PASSWORD'))
    await openFixtureAccount(page, 'E2E_CANCEL_SLUG', '/faturamento')
    page.once('dialog', dialog => dialog.accept())
    await page.getByTestId('subscription-cancel').click()
    await expect(page.getByTestId('cancellation-notice')).toContainText('Não haverá reembolso')
    await invokeControl('lifecycle/period-end', { account: requiredFixture('E2E_CANCEL_SLUG') })
    await openFixtureAccount(page, 'E2E_CANCEL_SLUG')
    await expect(page.getByTestId('overview-plan-card')).toContainText('Conta Simples')
  })
})
