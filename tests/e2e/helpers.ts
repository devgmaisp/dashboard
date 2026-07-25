import { expect, test as base, type APIRequestContext, type Page } from '@playwright/test'

export const test = base
export { expect }

/**
 * True when the run must not silently soft-skip: CI or an explicit forced run.
 */
function stackIsMandatory(): boolean {
  return process.env.CI === 'true' || process.env.E2E_FORCE_RUN === '1'
}

export function skipWithoutStack() {
  if (process.env.E2E_STACK_AVAILABLE === '1') {
    return
  }

  // In CI (or a forced run) the Compose stack MUST be provisioned; fail hard so the
  // gate cannot pass green with zero contract assertions. Only soft-skip locally.
  if (stackIsMandatory()) {
    throw new Error(
      'E2E stack unavailable while CI/E2E_FORCE_RUN require a provisioned Compose stack (Nuxt, Laravel, Mailpit).'
    )
  }

  base.skip(true, 'Requer Nuxt, Laravel e Mailpit do perfil Compose.')
}

export function uniqueEmail(prefix = 'e2e'): string {
  return `${prefix}.${Date.now()}.${Math.random().toString(36).slice(2)}@example.test`
}

export async function registerViaUi(page: Page, email = uniqueEmail()) {
  await page.goto('/auth/register')
  await page.getByLabel('Nome').fill('Pessoa E2E')
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Senha', { exact: true }).fill('SaaS-E2E-2026!')
  await page.getByLabel(/confirm/i).fill('SaaS-E2E-2026!')
  await page.getByRole('button', { name: /criar conta/i }).click()
  await expect(page).toHaveURL(/pending-verification/)
  return { email, password: 'SaaS-E2E-2026!' }
}

export async function loginViaUi(page: Page, email: string, password: string) {
  await page.goto('/auth/login')
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel('Senha').fill(password)
  await page.getByRole('button', { name: /entrar/i }).click()
  await expect(page).toHaveURL(/\/accounts\//)
}

export async function latestMailLink(recipient: string, pattern: RegExp): Promise<string> {
  const mailpit = process.env.E2E_MAILPIT_URL ?? 'http://localhost:8025'
  await expect.poll(async () => {
    const response = await fetch(`${mailpit}/api/v1/search?query=to:${encodeURIComponent(recipient)}`)
    const body = await response.json() as { messages?: unknown[] }
    return body.messages?.length ?? 0
  }).toBeGreaterThan(0)

  const search = await fetch(`${mailpit}/api/v1/search?query=to:${encodeURIComponent(recipient)}`)
  const result = await search.json() as { messages: Array<{ ID: string }> }
  const message = await fetch(`${mailpit}/api/v1/message/${result.messages[0]!.ID}`)
  const body = await message.text()
  const match = body.match(pattern)
  if (!match?.[0]) {
    throw new Error(`Link esperado não encontrado no e-mail enviado para ${recipient}.`)
  }
  return match[0].replaceAll('&amp;', '&')
}

export interface ApiIdentity {
  token: string
  accounts: Array<{ slug: string, is_personal: boolean }>
}

export async function apiLogin(request: APIRequestContext, email: string, password: string): Promise<ApiIdentity> {
  const base = process.env.E2E_API_URL ?? 'http://localhost:8000'
  const response = await request.post(`${base}/api/v1/auth/login`, { data: { email, password } })
  expect(response.ok()).toBeTruthy()
  return await response.json() as ApiIdentity
}

export async function apiCreateOrganization(
  request: APIRequestContext,
  identity: ApiIdentity,
  name = `Organização ${Date.now()}`
) {
  const base = process.env.E2E_API_URL ?? 'http://localhost:8000'
  const response = await request.post(`${base}/api/v1/accounts`, {
    headers: { Authorization: `Bearer ${identity.token}` },
    data: { name }
  })
  expect(response.ok()).toBeTruthy()
  return (await response.json() as { data: { slug: string, name: string } }).data
}

export function requiredFixture(name: string): string {
  const value = process.env[name]
  if (!value && stackIsMandatory()) {
    throw new Error(`Fixture env ${name} ausente enquanto CI/E2E_FORCE_RUN exigem o stack Compose provisionado.`)
  }
  base.skip(!value, `Defina ${name} com a fixture determinística do Compose.`)
  return value ?? ''
}

export async function openFixtureAccount(page: Page, envName: string, suffix = '') {
  const slug = requiredFixture(envName)
  await page.goto(`/accounts/${slug}${suffix}`)
  return slug
}

export async function fillPayerIfRequested(page: Page) {
  const payer = page.getByTestId('checkout-payer')
  if (await payer.isVisible().catch(() => false)) {
    const inputs = payer.locator('input')
    const values = ['52998224725', '11999999999', '01001000', 'Praça da Sé', '100', '', 'Sé', 'São Paulo', 'SP']
    for (const [index, value] of values.entries()) {
      await inputs.nth(index).fill(value)
    }
  }
}

export async function startCheckout(page: Page, accountEnv: string, method: 'credit_card' | 'pix' | 'boleto') {
  await openFixtureAccount(page, accountEnv, '/faturamento/planos')
  await page.getByTestId('select-plan-pagante').click()
  await page.getByTestId('checkout-method').click()
  await page.getByRole('option', { name: BILLING_METHOD_NAMES[method] }).click()
  await fillPayerIfRequested(page)
  await page.getByTestId('checkout-submit').click()
}

const BILLING_METHOD_NAMES = {
  credit_card: 'Cartão de crédito',
  pix: 'Pix',
  boleto: 'Boleto'
} as const

export async function invokeControl(path: string, data: Record<string, unknown>) {
  const root = requiredFixture('E2E_CONTROL_URL')
  const response = await fetch(`${root.replace(/\/$/, '')}/${path.replace(/^\//, '')}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(process.env.E2E_CONTROL_TOKEN ? { Authorization: `Bearer ${process.env.E2E_CONTROL_TOKEN}` } : {})
    },
    body: JSON.stringify(data)
  })
  expect(response.ok()).toBeTruthy()
}
