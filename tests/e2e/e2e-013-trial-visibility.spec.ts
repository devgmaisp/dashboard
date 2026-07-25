import { expect, loginViaUi, openFixtureAccount, requiredFixture, skipWithoutStack, test } from './helpers'

test.describe('E2E-013 teste de 14 dias', () => {
  skipWithoutStack()
  test('mostra Pagante, dias restantes e ausência de forma de pagamento', async ({ page }) => {
    await loginViaUi(page, requiredFixture('E2E_TRIAL_EMAIL'), requiredFixture('E2E_TRIAL_PASSWORD'))
    await openFixtureAccount(page, 'E2E_TRIAL_SLUG')
    await expect(page.getByTestId('state-trial')).toContainText(/14 dias|13 dias/)
    await expect(page.getByTestId('state-trial')).toContainText('Nenhuma forma de pagamento')
    await expect(page.getByTestId('overview-plan-card')).toContainText('Pagante')
  })
})
