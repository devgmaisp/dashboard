<script setup lang="ts">
import type {
  ApiEnvelope,
  BillingMethod,
  BillingSummary,
  CheckoutResult,
  PayerInput,
  PlanCatalog,
  PlanCode,
  PlanOption
} from '#shared/types/api'

const api = useApi()
const { currentSlug } = useAccounts()
const { isOwner, refresh: refreshEntitlements } = useEntitlements()

useSeoMeta({ title: 'Planos' })

const catalog = ref<PlanCatalog | null>(null)
const billing = ref<BillingSummary | null>(null)
const selectedPlan = ref<PlanCode>('pagante')
const method = ref<BillingMethod>('credit_card')
const busy = ref(false)
const pendingResult = ref<CheckoutResult | null>(null)
const notice = ref<string | null>(null)
const errorMessage = ref<string | null>(null)
const payer = reactive<PayerInput>({
  document: '',
  phone: '',
  postal_code: '',
  address_street: '',
  address_number: '',
  address_complement: '',
  address_district: '',
  address_city: '',
  address_state: ''
})

const methodItems = (Object.entries(BILLING_METHOD_LABELS) as [BillingMethod, string][])
  .map(([value, label]) => ({ value, label }))
const selected = computed(() => catalog.value?.plans.find(plan => plan.code === selectedPlan.value) ?? null)
const needsPayer = computed(() => !billing.value?.payer)
const currentPlan = computed(() => catalog.value?.plans.find(plan => plan.is_current) ?? null)
const estimatedProration = computed(() => {
  if (selected.value?.change !== 'upgrade' || !billing.value?.subscription?.current_period_end) {
    return null
  }
  const priceDifference = Math.max(0, selected.value.price_cents - (currentPlan.value?.price_cents ?? 0))
  const periodStart = new Date(billing.value.subscription.current_period_start ?? Date.now())
  const periodEnd = new Date(billing.value.subscription.current_period_end)
  const totalDays = Math.max(1, Math.round((periodEnd.getTime() - periodStart.getTime()) / 86_400_000))
  const remainingDays = Math.max(1, Math.round((periodEnd.getTime() - Date.now()) / 86_400_000))
  return Math.max(1, Math.round(priceDifference * Math.min(1, remainingDays / totalDays)))
})

async function load() {
  if (!currentSlug.value) {
    return
  }
  const [plansResponse, billingResponse] = await Promise.all([
    api.get<ApiEnvelope<PlanCatalog>>('plans', { account: currentSlug.value }),
    isOwner.value
      ? api.get<ApiEnvelope<BillingSummary>>(`accounts/${currentSlug.value}/billing`)
      : Promise.resolve(null)
  ])
  catalog.value = plansResponse.data
  billing.value = billingResponse?.data ?? null
}

await useAsyncData(`plans:${currentSlug.value}`, load, { watch: [currentSlug] })

function selectPlan(plan: PlanOption) {
  selectedPlan.value = plan.code
  pendingResult.value = null
  notice.value = null
  errorMessage.value = null
}

async function submitChange() {
  if (!currentSlug.value || !selected.value || selected.value.change === 'current') {
    return
  }
  if (
    selected.value.change !== 'downgrade_period_end'
    && needsPayer.value
    && Object.entries(payer).some(([key, value]) => key !== 'address_complement' && !String(value).trim())
  ) {
    errorMessage.value = 'Preencha todos os campos obrigatórios da identificação do pagador.'
    return
  }
  busy.value = true
  notice.value = null
  errorMessage.value = null
  try {
    if (selected.value.change === 'downgrade_period_end') {
      const response = await api.post<ApiEnvelope<{ effective_at: string, warning?: string }>>(
        `accounts/${currentSlug.value}/billing/downgrade`,
        { plan_code: selected.value.code }
      )
      notice.value = `${response.message ?? 'Mudança agendada.'} O plano atual segue até ${formatDate(response.data.effective_at)}; não há reembolso e os dados permanecem preservados.`
    } else if (billing.value?.subscription?.status === 'active') {
      const response = await api.post<ApiEnvelope<{
        proration_cents: number
        status?: string
        invoice_url?: string | null
      }>>(
        `accounts/${currentSlug.value}/billing/upgrade`,
        {
          plan_code: selected.value.code,
          billing_method: method.value,
          ...(needsPayer.value ? { payer: { ...payer } } : {})
        }
      )
      // Only claim activation once Laravel reports the proration charge is settled.
      // Pix/boleto (and async card) upgrades stay in the pending confirmation UX.
      if (response.data.status === 'confirmed') {
        notice.value = `${response.message ?? 'Upgrade realizado.'} Cobrança proporcional: ${formatCents(response.data.proration_cents)}.`
      } else {
        pendingResult.value = {
          subscription_id: billing.value?.subscription?.id ?? 0,
          status: 'pending',
          checkout_url: response.data.invoice_url ?? null,
          checkout_id: null,
          expires_at: null,
          plan_code: selected.value.code,
          billing_method: method.value,
          message: response.message ?? '',
          entitlements_unchanged: true,
          catalog_price_cents: selected.value.price_cents
        }
      }
    } else {
      const response = await api.post<ApiEnvelope<CheckoutResult>>(
        `accounts/${currentSlug.value}/billing/checkout`,
        {
          plan_code: selected.value.code,
          billing_method: method.value,
          ...(needsPayer.value ? { payer: { ...payer } } : {})
        }
      )
      pendingResult.value = response.data
      notice.value = 'Checkout criado. O plano continua inalterado até a confirmação do pagamento.'
    }
    await Promise.all([load(), refreshEntitlements()])
  } catch (error) {
    errorMessage.value = apiError(error).message
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <UDashboardPanel id="plans">
    <template #header>
      <UDashboardNavbar title="Planos" />
    </template>
    <template #body>
      <div class="space-y-6" data-testid="plans-page">
        <AccessAccountContextHeader title="Compare os planos" description="Todos os preços são mensais e cobrados em reais (BRL)." />
        <AccessAccountStateBanner />
        <div class="grid gap-4 lg:grid-cols-3" data-testid="plans-grid">
          <UCard
            v-for="plan in catalog?.plans"
            :key="plan.code"
            :class="{ 'ring-2 ring-primary': selectedPlan === plan.code }"
            :data-testid="`plan-${plan.code}`"
          >
            <template #header>
              <div class="flex items-center justify-between gap-2">
                <h2 class="font-semibold">
                  {{ plan.name }}
                </h2>
                <UBadge v-if="plan.is_current" color="success">
                  Plano atual
                </UBadge>
              </div>
            </template>
            <p class="text-2xl font-semibold">
              {{ formatCents(plan.price_cents) }}<span class="text-sm font-normal text-muted">/mês</span>
            </p>
            <ul class="mt-4 space-y-2 text-sm">
              <li v-for="(enabled, capability) in plan.capabilities" :key="capability" class="flex gap-2">
                <UIcon :name="enabled ? 'i-lucide-check' : 'i-lucide-minus'" aria-hidden="true" />
                {{ capabilityLabel(capability) }}
              </li>
              <li v-for="(quota, key) in plan.quotas" :key="key">
                {{ quotaLabel(key) }}: {{ quotaValueLabel(quota) }}
              </li>
            </ul>
            <template #footer>
              <UButton
                v-if="!plan.is_current"
                block
                variant="soft"
                :data-testid="`select-plan-${plan.code}`"
                @click="selectPlan(plan)"
              >
                Selecionar {{ plan.name }}
              </UButton>
            </template>
          </UCard>
        </div>

        <AccessRoleDenied v-if="!isOwner" required-role="owner" action="a contratação ou mudança de plano" />
        <UCard v-else-if="selected?.change && selected.change !== 'current'" data-testid="checkout-form">
          <template #header>
            <h2 class="font-semibold">
              Confirmar mudança para {{ selected.name }}
            </h2>
          </template>
          <UAlert
            v-if="estimatedProration !== null"
            class="mb-4"
            color="info"
            variant="subtle"
            title="Upgrade imediato"
            :description="`Valor proporcional estimado para o restante do período: ${formatCents(estimatedProration)}. A API exibirá e cobrará o valor proporcional definitivo.`"
            data-testid="proration-quote"
          />
          <UAlert
            v-if="selected.change === 'downgrade_period_end'"
            class="mb-4"
            color="warning"
            variant="subtle"
            title="Mudança no fim do período"
            description="O plano e os acessos atuais continuam até o fim do período pago. Não há reembolso e nenhum dado será apagado."
          />
          <template v-else>
            <UFormField label="Forma de pagamento" class="mb-4">
              <USelect v-model="method" :items="methodItems" data-testid="checkout-method" />
            </UFormField>
            <UAlert
              v-if="method === 'boleto'"
              class="mb-4"
              color="warning"
              variant="subtle"
              title="Confirmação do boleto pode levar até três dias úteis"
              description="O plano permanecerá pendente até o banco confirmar o pagamento."
              data-testid="boleto-delay"
            />
            <p v-if="method === 'pix'" class="mb-4 text-sm text-muted">
              O código Pix aparecerá na cobrança e o acesso será liberado somente após confirmação.
            </p>
            <div v-if="needsPayer" class="grid gap-3 sm:grid-cols-2" data-testid="checkout-payer">
              <UFormField label="CPF ou CNPJ" required>
                <UInput v-model="payer.document" required />
              </UFormField>
              <UFormField label="Telefone" required>
                <UInput v-model="payer.phone" required />
              </UFormField>
              <UFormField label="CEP" required>
                <UInput v-model="payer.postal_code" required />
              </UFormField>
              <UFormField label="Logradouro" required>
                <UInput v-model="payer.address_street" required />
              </UFormField>
              <UFormField label="Número" required>
                <UInput v-model="payer.address_number" required />
              </UFormField>
              <UFormField label="Complemento">
                <UInput v-model="payer.address_complement" />
              </UFormField>
              <UFormField label="Bairro" required>
                <UInput v-model="payer.address_district" required />
              </UFormField>
              <UFormField label="Cidade" required>
                <UInput v-model="payer.address_city" required />
              </UFormField>
              <UFormField label="UF" required>
                <UInput v-model="payer.address_state" maxlength="2" required />
              </UFormField>
            </div>
            <p v-else class="text-sm text-muted" data-testid="payer-reused">
              A identificação do pagador já cadastrada será reutilizada.
            </p>
          </template>
          <template #footer>
            <UButton :loading="busy" data-testid="checkout-submit" @click="submitChange">
              {{ selected.change === 'downgrade_period_end' ? 'Agendar mudança' : 'Continuar' }}
            </UButton>
          </template>
        </UCard>

        <UAlert
          v-if="notice"
          color="success"
          variant="subtle"
          role="status"
          :description="notice"
          data-testid="plans-notice"
        />
        <UAlert
          v-if="errorMessage"
          color="error"
          variant="subtle"
          role="alert"
          :description="errorMessage"
        />
        <UAlert
          v-if="pendingResult"
          color="warning"
          variant="subtle"
          role="status"
          title="Aguardando confirmação do pagamento"
          description="Retornar do checkout não ativa o plano. Esta página continuará mostrando o plano anterior até a API confirmar o pagamento."
          data-testid="checkout-pending"
        >
          <template v-if="pendingResult.checkout_url" #actions>
            <UButton :to="pendingResult.checkout_url ?? undefined" target="_blank" color="warning">
              Abrir checkout seguro
            </UButton>
          </template>
        </UAlert>
      </div>
    </template>
  </UDashboardPanel>
</template>
