import { expect, latestMailLink, registerViaUi, skipWithoutStack, test } from './helpers'

test.describe('E2E-001 cadastro e verificação', () => {
  skipWithoutStack()
  test('cadastra sem dados fiscais e confirma o e-mail pelo Mailpit', async ({ page }) => {
    const { email } = await registerViaUi(page)
    await expect(page.getByLabel(/CPF|CNPJ/)).toHaveCount(0)
    const link = await latestMailLink(email, /https?:\/\/[^\s"'<>]+verify-email[^\s"'<>]*/i)
    await page.goto(link)
    await expect(page).toHaveURL(/\/accounts\//)
    await expect(page.getByTestId('state-trial')).toBeVisible()
  })
})
