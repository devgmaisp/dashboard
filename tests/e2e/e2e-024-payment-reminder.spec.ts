import { expect, invokeControl, latestMailLink, requiredFixture, skipWithoutStack, test } from './helpers'

test.describe('E2E-024 lembrete Pix', () => {
  skipWithoutStack()
  test('gera lembrete antes do vencimento', async () => {
    const email = requiredFixture('E2E_REMINDER_EMAIL')
    await invokeControl('lifecycle/send-reminders', { account: requiredFixture('E2E_REMINDER_SLUG') })
    const link = await latestMailLink(email, /https?:\/\/[^\s"'<>]+faturamento[^\s"'<>]*/i)
    expect(link).toContain('faturamento')
  })
})
