const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const shortDate = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })
const longDate = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })

export function formatCents(cents: number | null | undefined): string {
  return brl.format((cents ?? 0) / 100)
}

export function formatDate(value: string | null | undefined): string {
  if (!value) {
    return '—'
  }

  const date = new Date(value)

  return Number.isNaN(date.getTime()) ? '—' : shortDate.format(date)
}

export function formatLongDate(value: string | null | undefined): string {
  if (!value) {
    return '—'
  }

  const date = new Date(value)

  return Number.isNaN(date.getTime()) ? '—' : longDate.format(date)
}

export function daysUntil(value: string | null | undefined): number | null {
  if (!value) {
    return null
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return null
  }

  return Math.max(0, Math.ceil((date.getTime() - Date.now()) / 86_400_000))
}

export function pluralizeDays(count: number): string {
  return count === 1 ? '1 dia' : `${count} dias`
}
