<script setup lang="ts">
import type { PlanCode } from '#shared/types/api'

const props = withDefaults(defineProps<{
  capability: string
  requiredPlan?: PlanCode
  title?: string
  testid?: string
}>(), {
  requiredPlan: 'pagante',
  testid: 'locked-capability'
})

const { currentSlug } = useAccounts()
const { isOwner } = useEntitlements()

const plansPath = computed(() => `/accounts/${currentSlug.value}/faturamento/planos`)
const heading = computed(() => props.title ?? `${capabilityLabel(props.capability)} está bloqueado`)
</script>

<template>
  <div
    class="rounded-lg border border-dashed border-warning/60 bg-warning/5 p-6 text-center"
    role="status"
    aria-live="polite"
    :data-testid="testid"
    :data-required-plan="requiredPlan"
  >
    <UIcon name="i-lucide-lock" class="size-6 text-warning" aria-hidden="true" />

    <h3 class="mt-2 text-base font-semibold" :data-testid="`${testid}-title`">
      {{ heading }}
    </h3>

    <p class="mt-1 text-sm text-muted" :data-testid="`${testid}-message`">
      Este recurso não está incluído no plano atual desta conta.
      Ele faz parte do plano <strong>{{ planLabel(requiredPlan) }}</strong>.
    </p>

    <div class="mt-4 flex justify-center">
      <UButton
        v-if="isOwner"
        :to="plansPath"
        color="primary"
        :data-testid="`${testid}-upgrade`"
      >
        Comparar planos
      </UButton>
      <p v-else class="text-sm text-muted" :data-testid="`${testid}-owner-hint`">
        Peça ao {{ ROLE_LABELS.owner }} da conta para contratar o plano {{ planLabel(requiredPlan) }}.
      </p>
    </div>
  </div>
</template>
