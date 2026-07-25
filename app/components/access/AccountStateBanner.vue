<script setup lang="ts">
const { currentAccount, currentSlug } = useAccounts()
const { snapshot, isReadOnly, isProductLocked, isTrialing, trialDaysRemaining, isOwner } = useEntitlements()

const billingPath = computed(() => `/accounts/${currentSlug.value}/faturamento`)
const plansPath = computed(() => `/accounts/${currentSlug.value}/faturamento/planos`)

const preservedUntil = computed(() => currentAccount.value?.purge_at ?? null)

const pendingPayment = computed(() => snapshot.value.meta?.pending_payment === true || currentAccount.value?.access_state === 'pending')
</script>

<template>
  <div v-if="currentAccount" class="flex flex-col gap-2" data-testid="account-state-banners">
    <UAlert
      v-if="isTrialing"
      color="info"
      variant="subtle"
      icon="i-lucide-hourglass"
      role="status"
      data-testid="state-trial"
      :title="`Período de teste do plano ${planLabel('pagante')}`"
    >
      <template #description>
        <span data-testid="state-trial-description">
          Faltam {{ pluralizeDays(trialDaysRemaining ?? 0) }} de teste (termina em {{ formatDate(snapshot.trial.ends_at) }}).
          Nenhuma forma de pagamento foi solicitada. Ao terminar, a conta passa para {{ planLabel('simples') }} e seus dados são preservados.
        </span>
      </template>
      <template v-if="isOwner" #actions>
        <UButton
          :to="plansPath"
          size="xs"
          color="info"
          data-testid="state-trial-cta"
        >
          Ver planos
        </UButton>
      </template>
    </UAlert>

    <UAlert
      v-if="pendingPayment"
      color="warning"
      variant="subtle"
      icon="i-lucide-clock"
      role="status"
      data-testid="state-pending-payment"
      title="Pagamento aguardando confirmação"
      description="Seu acesso permanece como está até o pagamento ser confirmado pelo provedor. Nada é liberado apenas pelo retorno do checkout."
    >
      <template v-if="isOwner" #actions>
        <UButton
          :to="billingPath"
          size="xs"
          color="warning"
          data-testid="state-pending-cta"
        >
          Acompanhar faturamento
        </UButton>
      </template>
    </UAlert>

    <UAlert
      v-if="isReadOnly"
      color="error"
      variant="subtle"
      icon="i-lucide-lock"
      role="alert"
      data-testid="state-read-only"
      title="Conta em modo somente leitura"
      description="Há uma cobrança em atraso. Você continua vendo todos os dados, mas alterações estão bloqueadas até a regularização."
    >
      <template v-if="isOwner" #actions>
        <UButton
          :to="billingPath"
          size="xs"
          color="error"
          data-testid="state-read-only-cta"
        >
          Regularizar cobrança
        </UButton>
      </template>
    </UAlert>

    <UAlert
      v-if="isProductLocked && !isTrialing"
      color="neutral"
      variant="subtle"
      icon="i-lucide-package-open"
      role="status"
      data-testid="state-product-locked"
      :title="`Esta conta está na ${planLabel('simples')}`"
    >
      <template #description>
        <span data-testid="state-product-locked-description">
          Os dados continuam preservados e acessíveis, mas a área de produto exige o plano {{ planLabel('pagante') }}.
          Assine para restaurar o acesso completo.
        </span>
      </template>
      <template v-if="isOwner" #actions>
        <UButton
          :to="plansPath"
          size="xs"
          color="neutral"
          data-testid="state-product-locked-cta"
        >
          Ver planos
        </UButton>
      </template>
    </UAlert>

    <UAlert
      v-if="preservedUntil"
      color="warning"
      variant="subtle"
      icon="i-lucide-archive-restore"
      role="alert"
      data-testid="state-preserved-data"
      title="Conta marcada para exclusão"
    >
      <template #description>
        <span data-testid="state-preserved-data-description">
          Os dados desta conta estão preservados até {{ formatLongDate(preservedUntil) }}. Restaure a conta antes dessa data para voltar a usá-la.
        </span>
      </template>
    </UAlert>
  </div>
</template>
