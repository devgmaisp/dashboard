import { expect, latestMailLink, loginViaUi, openFixtureAccount, requiredFixture, skipWithoutStack, test } from './helpers'

test.describe('E2E-005 convite e aceite', () => {
  skipWithoutStack()
  test('Administrador convida e a pessoa aceita pelo e-mail', async ({ page }) => {
    const email = requiredFixture('E2E_INVITEE_EMAIL')
    await loginViaUi(page, requiredFixture('E2E_OWNER_EMAIL'), requiredFixture('E2E_OWNER_PASSWORD'))
    await openFixtureAccount(page, 'E2E_ORG_SLUG', '/integrantes')
    await page.getByTestId('invite-email').fill(email)
    await page.getByTestId('invite-submit').click()
    await expect(page.getByTestId('invitations-list')).toContainText(email)
    const link = await latestMailLink(email, /https?:\/\/[^\s"'<>]+invitations[^\s"'<>]*/i)
    await page.getByTestId('user-menu').click()
    await page.getByTestId('logout-button').click()
    await loginViaUi(page, email, requiredFixture('E2E_INVITEE_PASSWORD'))
    await page.goto(link)
    await expect(page.getByText(/convite aceito|integrante/i)).toBeVisible()
  })
})
