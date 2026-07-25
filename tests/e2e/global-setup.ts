async function reachable(url: string): Promise<boolean> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(2_500) })
    return response.ok || response.status < 500
  } catch {
    return false
  }
}

export default async function globalSetup() {
  if (process.env.E2E_FORCE_RUN === '1') {
    process.env.E2E_STACK_AVAILABLE = '1'
    return
  }

  const frontend = process.env.E2E_BASE_URL ?? 'http://localhost:3000'
  const backend = process.env.E2E_API_URL ?? 'http://localhost:8000'
  const mailpit = process.env.E2E_MAILPIT_URL ?? 'http://localhost:8025'
  const checks = await Promise.all([
    reachable(frontend),
    reachable(`${backend}/up`),
    reachable(`${mailpit}/api/v1/messages`)
  ])

  process.env.E2E_STACK_AVAILABLE = checks.every(Boolean) ? '1' : '0'
}
