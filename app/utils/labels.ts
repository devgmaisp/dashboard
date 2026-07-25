import type { AccessMode, BaseRole, BillingMethod, PaymentStatus, PlanCode, SubscriptionStatus } from '#shared/types/api'

export const ROLE_LABELS: Record<BaseRole, string> = {
  owner: 'Proprietário',
  admin: 'Administrador',
  member: 'Membro',
  viewer: 'Visualizador'
}

export const PLAN_LABELS: Record<PlanCode, string> = {
  simples: 'Conta Simples',
  pagante: 'Pagante',
  premium: 'Premium'
}

export const BILLING_METHOD_LABELS: Record<BillingMethod, string> = {
  credit_card: 'Cartão de crédito',
  pix: 'Pix',
  boleto: 'Boleto'
}

export const ACCESS_MODE_LABELS: Record<AccessMode, string> = {
  full: 'Acesso completo',
  read_only: 'Somente leitura',
  product_locked: 'Produto bloqueado'
}

export const PERMISSION_LABELS: Record<string, string> = {
  'account:update': 'Editar a conta',
  'account:delete': 'Excluir a conta',
  'billing:view': 'Ver faturamento',
  'billing:manage': 'Gerenciar faturamento',
  'member:add': 'Adicionar integrantes',
  'member:update': 'Alterar funções de integrantes',
  'member:remove': 'Remover integrantes',
  'invitation:create': 'Criar convites',
  'invitation:cancel': 'Cancelar convites',
  'roles:manage': 'Gerenciar funções',
  'product:use': 'Usar o produto',
  'export:run': 'Exportar dados',
  'member:view': 'Ver integrantes'
}

export const CAPABILITY_LABELS: Record<string, string> = {
  'product.workspace': 'Área de trabalho do produto',
  'export.data': 'Exportação de dados',
  'api.access': 'API de integrações',
  'roles.custom': 'Funções personalizadas',
  'support.priority': 'Suporte prioritário'
}

export const QUOTA_LABELS: Record<string, string> = {
  'seats': 'Assentos',
  'projects': 'Projetos',
  'api.rate_limit': 'Limite de chamadas da API'
}

const SUBSCRIPTION_STATUS_LABELS: Record<string, string> = {
  trialing: 'Em teste',
  pending: 'Aguardando confirmação de pagamento',
  active: 'Ativa',
  past_due: 'Em atraso',
  canceled: 'Cancelada',
  expired: 'Expirada'
}

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  pending: 'Pendente',
  confirmed: 'Confirmado',
  received: 'Pago',
  paid: 'Pago',
  overdue: 'Em atraso',
  refunded: 'Reembolsado',
  canceled: 'Cancelado',
  failed: 'Falhou'
}

export function roleLabel(role: string | null | undefined, fallbackLabel?: string | null): string {
  if (!role) {
    return fallbackLabel ?? '—'
  }

  return ROLE_LABELS[role as BaseRole] ?? fallbackLabel ?? role
}

export function planLabel(code: string | null | undefined): string {
  if (!code) {
    return '—'
  }

  return PLAN_LABELS[code as PlanCode] ?? code
}

export function accountTypeLabel(isPersonal: boolean): string {
  return isPersonal ? 'Pessoal' : 'Organização'
}

export function billingMethodLabel(method: string | null | undefined): string {
  if (!method) {
    return '—'
  }

  return BILLING_METHOD_LABELS[method as BillingMethod] ?? method
}

export function subscriptionStatusLabel(status: SubscriptionStatus | null | undefined): string {
  if (!status) {
    return '—'
  }

  return SUBSCRIPTION_STATUS_LABELS[status] ?? status
}

export function paymentStatusLabel(status: PaymentStatus | null | undefined): string {
  if (!status) {
    return '—'
  }

  return PAYMENT_STATUS_LABELS[status] ?? status
}

export function paymentStatusColor(status: PaymentStatus | null | undefined): 'success' | 'warning' | 'error' | 'neutral' {
  switch (status) {
    case 'received':
    case 'confirmed':
    case 'paid':
      return 'success'
    case 'pending':
      return 'warning'
    case 'overdue':
    case 'failed':
      return 'error'
    default:
      return 'neutral'
  }
}

export function capabilityLabel(key: string): string {
  return CAPABILITY_LABELS[key] ?? key
}

export function quotaLabel(key: string): string {
  return QUOTA_LABELS[key] ?? key
}

export function permissionLabel(key: string): string {
  return PERMISSION_LABELS[key] ?? key
}

export function quotaValueLabel(value: number | null): string {
  return value === null ? 'Ilimitado' : String(value)
}
