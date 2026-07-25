import { expect, latestMailLink, requiredFixture, skipWithoutStack, test } from './helpers'

test.describe('E2E-003 recuperação de senha', () => {
  skipWithoutStack()
  test('solicita e conclui a redefinição pelo Mailpit', async ({ page }) => {
    const email = requiredFixture('E2E_RECOVERY_EMAIL')
    await page.goto('/auth/forgot-password')
    await page.getByLabel('E-mail').fill(email)
    await page.getByRole('button', { name: /enviar|recuperar/i }).click()
    const link = await latestMailLink(email, /https?:\/\/[^\s"'<>]+reset-password[^\s"'<>]*/i)
    await page.goto(link)
    await page.getByLabel('Nova senha', { exact: true }).fill('Nova-Senha-E2E-2026!')
    await page.getByLabel(/confirm/i).fill('Nova-Senha-E2E-2026!')
    await page.getByRole('button', { name: /redefinir/i }).click()
    await expect(page).toHaveURL(/auth\/login/)
  })
})
