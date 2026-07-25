<script setup lang="ts">
import type { BaseRole } from '#shared/types/api'

const props = withDefaults(defineProps<{
  requiredRole?: BaseRole
  action?: string
  testid?: string
}>(), {
  requiredRole: 'owner',
  action: 'esta ação',
  testid: 'role-denied'
})

const { role } = useEntitlements()

const requiredLabel = computed(() => ROLE_LABELS[props.requiredRole])
</script>

<template>
  <div
    class="rounded-lg border border-dashed border-error/60 bg-error/5 p-6 text-center"
    role="alert"
    :data-testid="testid"
    :data-required-role="requiredRole"
  >
    <UIcon name="i-lucide-shield-alert" class="size-6 text-error" aria-hidden="true" />

    <h3 class="mt-2 text-base font-semibold" :data-testid="`${testid}-title`">
      Acesso não permitido para sua função
    </h3>

    <p class="mt-1 text-sm text-muted" :data-testid="`${testid}-message`">
      Apenas quem tem a função <strong>{{ requiredLabel }}</strong> nesta conta pode executar {{ action }}.
      Sua função atual é <strong>{{ roleLabel(role) }}</strong>.
    </p>

    <p class="mt-2 text-sm text-muted" :data-testid="`${testid}-next-step`">
      Peça ao {{ requiredLabel }} da conta para continuar.
    </p>
  </div>
</template>
