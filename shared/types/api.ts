/**
 * Typed projection of the Laravel `/api/v1` contracts consumed by the Nuxt
 * customer application. Nothing here may ever carry a bearer token.
 */

export type AccountType = 'personal' | 'organization'
export type AccessState = 'active' | 'read_only' | 'locked' | string
export type AccessMode = 'full' | 'read_only' | 'product_locked'
export type PlanCode = 'simples' | 'pagante' | 'premium'
export type BaseRole = 'owner' | 'admin' | 'member' | 'viewer'
export type BillingMethod = 'credit_card' | 'pix' | 'boleto'
export type SubscriptionStatus = 'trialing' | 'pending' | 'active' | 'past_due' | 'canceled' | 'expired' | string
export type PaymentStatus = 'pending' | 'confirmed' | 'received' | 'overdue' | 'refunded' | 'canceled' | string

export interface ApiUser {
  id: number
  name: string
  email: string
  email_verified: boolean
  email_verified_at: string | null
  current_account_id: number | null
  trial_consumed_at: string | null
}

export interface ApiAccount {
  id: number
  name: string
  slug: string
  type: AccountType
  is_personal: boolean
  access_state: AccessState
  plan_code: PlanCode
  trial_ends_at: string | null
  purge_at: string | null
  role: string | null
  role_label: string | null
  is_current: boolean
  supports_invitations: boolean
}

export interface RecoverableAccount {
  id: number
  name: string
  slug: string
  purge_at: string | null
}

export interface IdentityPayload {
  token?: string
  token_type?: string
  message?: string
  user: ApiUser | null
  accounts: ApiAccount[]
  current_account: ApiAccount | null
  verification_required?: boolean
  requires_account_recovery?: boolean
  recoverable_accounts?: RecoverableAccount[]
}

export interface AuthSession {
  authenticated: boolean
  user: ApiUser | null
  accounts: ApiAccount[]
  currentAccount: ApiAccount | null
  verificationRequired: boolean
  requiresAccountRecovery: boolean
  recoverableAccounts: RecoverableAccount[]
}

export interface EntitlementTrial {
  ends_at: string | null
  days_remaining: number | null
  is_trialing: boolean
  show_checkout_cta: boolean
}

export interface EntitlementSnapshot {
  plan_code: PlanCode
  access_mode: AccessMode
  capabilities: Record<string, boolean>
  quotas: Record<string, number | null>
  version: number
  meta: Record<string, unknown>
  trial: EntitlementTrial
}

export interface AccountMember {
  user_id: number
  account_id: number
  name: string
  email: string
  role: string
  role_label: string
}

export interface AccountInvitation {
  id: number
  code: string
  account_id: number
  email: string
  role: string
  expires_at: string | null
  accepted_at: string | null
}

export interface CustomRole {
  id: number
  name: string
  is_custom: boolean
  is_active: boolean
  fallback_role: string | null
  permissions: string[]
}

export interface PlanOption {
  code: PlanCode
  name: string
  price_cents: number
  currency: string
  is_current: boolean
  capabilities: Record<string, boolean>
  quotas: Record<string, number | null>
  change: 'current' | 'upgrade' | 'downgrade_period_end' | null
}

export interface PlanCatalog {
  plans: PlanOption[]
  current_plan_code: PlanCode
  trial: {
    ends_at: string | null
    is_trialing: boolean
    provides: PlanCode | null
  }
  complimentary: {
    plan_code: PlanCode | null
    ends_at: string | null
    message: string
  } | null
  can_checkout: boolean
  purchase_directed_to_owner: boolean
}

export interface BillingInvoice {
  id: number
  asaas_payment_id: string | null
  subscription_id: number | null
  amount_cents: number
  status: PaymentStatus
  due_at: string | null
  paid_at: string | null
  billing_type: BillingMethod | null
  invoice_url: string | null
  pix_qr_code: string | null
  pix_copy_paste: string | null
  boleto_barcode: string | null
  failure_reason: string | null
  is_proration: boolean
  is_duplicate: boolean
  is_refund: boolean
  message?: string
}

export interface BillingSubscription {
  id: number
  status: SubscriptionStatus
  plan_code: PlanCode | null
  billing_method: BillingMethod | null
  pending_billing_method: BillingMethod | null
  current_period_start: string | null
  current_period_end: string | null
  next_charge_at: string | null
  cancel_at: string | null
  scheduled_plan_id: number | null
  scheduled_plan_code: PlanCode | null
  overdue_since: string | null
  amount_cents: number | null
  duplicate_charge_flag: boolean
  operator_force_activated: boolean
  no_refund: boolean
}

export interface BillingPendingCheckout {
  status: string
  subscription_id: number
  plan_code: PlanCode | null
  checkout_url: string | null
  expires_at: string | null
  message: string
}

export interface PayerSummary {
  document_type: string
  document_last4: string
  phone_last4: string
  address_city: string
  address_state: string
  postal_code: string
}

export interface BillingSummary {
  plan_code: PlanCode
  access_state: AccessState
  checkout_available: boolean
  pending: BillingPendingCheckout | null
  subscription: BillingSubscription | null
  payer: PayerSummary | null
  invoices: BillingInvoice[]
  meta: {
    current_page: number
    last_page: number
    per_page: number
    total: number
    first_run: boolean
    first_run_message: string | null
  }
}

export interface PayerInput {
  document: string
  phone: string
  postal_code: string
  address_street: string
  address_number: string
  address_complement?: string
  address_district: string
  address_city: string
  address_state: string
}

export interface CheckoutResult {
  subscription_id: number
  status: string
  checkout_url: string | null
  checkout_id: string | null
  expires_at: string | null
  plan_code: PlanCode
  billing_method: BillingMethod
  message: string
  entitlements_unchanged: boolean
  catalog_price_cents: number
}

export interface ApiEnvelope<T> {
  data: T
  message?: string
  meta?: Record<string, unknown>
  code?: string
}

export interface ApiErrorBody {
  message?: string
  code?: string
  errors?: Record<string, string[]>
  required_plan?: PlanCode
  entitlement?: string
  upgrade_available?: boolean
}
