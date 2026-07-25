<script setup lang="ts">
import type { ApiEnvelope, BillingInvoice, BillingMethod, BillingSummary, PayerInput } from '#shared/types/api'

const api = useApi()
const { currentSlug } = useAccounts()
const { isOwner } = useEntitlements()

useSeoMeta({ title: 'Faturamento' })

const summary = ref<BillingSummary | null>(null)
const busy = ref(false)
const notice = ref<string | null>(null)
const errorMessage = ref<string | null>(null)
const paymentMethod = ref<BillingMethod>('credit_card')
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

async function loadBilling() {
  if (!currentSlug.value || !isOwner.value) {
    return
  }
  const response = await api.get<ApiEnvelope<BillingSummary>>(`accounts/${currentSlug.value}/billing`)
  summary.value = response.data
  paymentMethod.value = response.data.subscription?.billing_method ?? 'credit_card'
}

await useAsyncData(`billing:${currentSlug.value}`, loadBilling, { watch: [currentSlug] })

async function run(action: () => Promise<ApiEnvelope<unknown>>, fallback: string) {
  busy.value = true
  notice.value = null
  errorMessage.value = null
  try {
    const response = await action()
    notice.value = response.message ?? fallback
    await loadBilling()
  } catch (error) {
    errorMessage.value = apiError(error).message
  } finally {
    busy.value = false
  }
}

async function savePayer() {
  await run(
    () => api.put(`accounts/${currentSlug.value}/billing/payer`, { ...payer }),
    'Identificação do pagador atualizada.'
  )
}

async function replaceMethod() {
  await run(
    () => api.post(`accounts/${currentSlug.value}/billing/payment-method`, { billing_method: paymentMethod.value }),
    'Forma de pagamento atualizada para os próximos ciclos.'
  )
}

async function pay(invoice: BillingInvoice) {
  const response = await api.post<ApiEnvelope<BillingInvoice>>(`accounts/${currentSlug.value}/billing/pay/${invoice.id}`)
  const data = response.data
  notice.value = data.pix_copy_paste
    ? `Pix disponível: ${data.pix_copy_paste}`
    : data.boleto_barcode
      ? `Código do boleto: ${data.boleto_barcode}`
      : 'Cobrança aberta para pagamento.'
  await loadBilling()
}

async function cancelSubscription() {
  if (confirm('Agendar cancelamento no fim do período? Não haverá reembolso.')) {
    await run(() => api.post(`accounts/${currentSlug.value}/billing/cancel`), 'Cancelamento agendado.')
  }
}

async function reverseCancellation() {
  await run(() => api.post(`accounts/${currentSlug.value}/billing/cancel/reverse`), 'Cancelamento desfeito.')
}

async function clearDowngrade() {
  await run(() => api.post(`accounts/${currentSlug.value}/billing/downgrade/clear`), 'Mudança de plano cancelada.')
}
</script>

<template>
  <UDashboardPanel id="billing">
    <template #header>
      <UDashboardNavbar title="Faturamento" />
    </template>
    <template #body>
      <div class="space-y-6" data-testid="billing-page">
        <AccessAccountContextHeader title="Faturamento" description="Assinatura, cobranças e identificação do pagador da conta ativa." />
        <AccessAccountStateBanner />
        <AccessRoleDenied
          v-if="!isOwner"
          required-role="owner"
          action="o faturamento"
          testid="billing-role-denied"
        />
        <template v-else>
          <UAlert
            v-if="notice"
            color="success"
            variant="subtle"
            role="status"
            :description="notice"
            data-testid="billing-notice"
          />
          <UAlert
            v-if="errorMessage"
            color="error"
            variant="subtle"
            role="alert"
            :description="errorMessage"
          />
          <UAlert
            v-if="summary?.pending"
            color="warning"
            variant="subtle"
            role="status"
            title="Pagamento pendente"
            description="O checkout foi iniciado, mas o plano só será ativado após a confirmação da operadora."
            data-testid="billing-pending"
          />

          <UCard>
            <template #header>
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h2 class="font-semibold">
                  Assinatura
                </h2>
                <UButton :to="`/accounts/${currentSlug}/faturamento/planos`" data-testid="billing-plans">
                  Comparar planos
                </UButton>
              </div>
            </template>
            <div v-if="summary?.subscription" class="grid gap-4 sm:grid-cols-3" data-testid="subscription-summary">
              <div>
                <p class="text-sm text-muted">
                  Plano
                </p><p class="font-medium">
                  {{ planLabel(summary.subscription.plan_code) }}
                </p>
              </div>
              <div>
                <p class="text-sm text-muted">
                  Situação
                </p><p class="font-medium">
                  {{ subscriptionStatusLabel(summary.subscription.status) }}
                </p>
              </div>
              <div>
                <p class="text-sm text-muted">
                  Período atual
                </p><p class="font-medium">
                  até {{ formatDate(summary.subscription.current_period_end) }}
                </p>
              </div>
              <UAlert
                v-if="summary.subscription.scheduled_plan_code"
                class="sm:col-span-3"
                color="info"
                variant="subtle"
                :title="`Mudança para ${planLabel(summary.subscription.scheduled_plan_code)} agendada`"
                :description="`O plano atual continua até ${formatDate(summary.subscription.current_period_end)}. Os dados excedentes serão preservados.`"
              />
              <UAlert
                v-if="summary.subscription.cancel_at"
                class="sm:col-span-3"
                color="warning"
                variant="subtle"
                title="Cancelamento agendado"
                :description="`O acesso continua até ${formatDate(summary.subscription.cancel_at)}. Não haverá reembolso.`"
                data-testid="cancellation-notice"
              />
            </div>
            <p v-else class="text-sm text-muted">
              Nenhuma assinatura paga ativa.
            </p>
            <template v-if="summary?.subscription" #footer>
              <div class="flex flex-wrap gap-2">
                <UButton
                  v-if="summary.subscription.scheduled_plan_code"
                  variant="soft"
                  @click="clearDowngrade"
                >
                  Desfazer mudança
                </UButton>
                <UButton
                  v-if="summary.subscription.cancel_at"
                  variant="soft"
                  @click="reverseCancellation"
                >
                  Desfazer cancelamento
                </UButton>
                <UButton
                  v-else
                  color="error"
                  variant="soft"
                  data-testid="subscription-cancel"
                  @click="cancelSubscription"
                >
                  Cancelar no fim do período
                </UButton>
              </div>
            </template>
          </UCard>

          <UCard>
            <template #header>
              <h2 class="font-semibold">
                Identificação do pagador
              </h2>
            </template>
            <p v-if="summary?.payer" class="mb-4 text-sm text-muted" data-testid="payer-summary">
              {{ summary.payer.document_type }} final {{ summary.payer.document_last4 }} · {{ summary.payer.address_city }}/{{ summary.payer.address_state }}
            </p>
            <form class="grid gap-3 sm:grid-cols-2" @submit.prevent="savePayer">
              <UFormField label="CPF ou CNPJ" required>
                <UInput v-model="payer.document" required data-testid="payer-document" />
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
              <div class="self-end">
                <UButton type="submit" :loading="busy" data-testid="payer-submit">
                  Salvar pagador
                </UButton>
              </div>
            </form>
          </UCard>

          <UCard v-if="summary?.subscription">
            <template #header>
              <h2 class="font-semibold">
                Forma de pagamento
              </h2>
            </template>
            <form class="flex flex-wrap items-end gap-3" @submit.prevent="replaceMethod">
              <UFormField label="Próximos ciclos">
                <USelect v-model="paymentMethod" :items="methodItems" data-testid="payment-method" />
              </UFormField>
              <UButton type="submit" :loading="busy" data-testid="payment-method-submit">
                Substituir forma
              </UButton>
            </form>
            <p class="mt-3 text-sm text-muted">
              Cartão renova automaticamente. Pix e boleto exigem pagamento a cada ciclo.
            </p>
          </UCard>

          <UCard>
            <template #header>
              <h2 class="font-semibold">
                Histórico de cobranças
              </h2>
            </template>
            <p v-if="!summary?.invoices.length" class="text-sm text-muted">
              Ainda não há cobranças nesta conta.
            </p>
            <ul v-else class="divide-y divide-default" data-testid="billing-history">
              <li v-for="invoice in summary.invoices" :key="invoice.id" class="flex flex-wrap items-center gap-3 py-3">
                <div class="flex-1">
                  <p class="font-medium">
                    {{ formatCents(invoice.amount_cents) }}
                  </p>
                  <p class="text-sm text-muted">
                    Vencimento {{ formatDate(invoice.due_at) }} · {{ billingMethodLabel(invoice.billing_type) }}
                  </p>
                </div>
                <UBadge :color="paymentStatusColor(invoice.status)">
                  {{ paymentStatusLabel(invoice.status) }}
                </UBadge>
                <UButton
                  v-if="invoice.status === 'pending' || invoice.status === 'overdue'"
                  variant="soft"
                  :data-testid="`pay-invoice-${invoice.id}`"
                  @click="pay(invoice)"
                >
                  Pagar
                </UButton>
                <UButton
                  v-if="invoice.invoice_url"
                  :to="invoice.invoice_url ?? undefined"
                  target="_blank"
                  variant="ghost"
                >
                  Abrir cobrança
                </UButton>
              </li>
            </ul>
          </UCard>
        </template>
      </div>
    </template>
  </UDashboardPanel>
</template>
