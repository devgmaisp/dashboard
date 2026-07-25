<script setup lang="ts">
defineProps<{
  title: string
  description?: string
}>()

const { currentAccount } = useAccounts()
const { planCode, accessMode, isTrialing } = useEntitlements()
</script>

<template>
  <div class="flex flex-col gap-3 border-b border-default pb-4" data-testid="account-context-header">
    <div class="flex flex-wrap items-center gap-2">
      <h1 class="text-xl font-semibold" data-testid="page-title">
        {{ title }}
      </h1>
      <slot name="actions" />
    </div>

    <p v-if="description" class="text-sm text-muted" data-testid="page-description">
      {{ description }}
    </p>

    <!-- Every account-scoped screen states which account, type and role is active. -->
    <div
      v-if="currentAccount"
      class="flex flex-wrap items-center gap-2 text-sm"
      data-testid="account-context"
      :data-account-slug="currentAccount.slug"
    >
      <UBadge color="neutral" variant="subtle" data-testid="account-context-name">
        {{ currentAccount.name }}
      </UBadge>
      <UBadge color="neutral" variant="outline" data-testid="account-context-type">
        {{ accountTypeLabel(currentAccount.is_personal) }}
      </UBadge>
      <UBadge color="primary" variant="outline" data-testid="account-context-role">
        {{ roleLabel(currentAccount.role, currentAccount.role_label) }}
      </UBadge>
      <UBadge
        :color="planCode === 'simples' ? 'neutral' : 'success'"
        variant="subtle"
        data-testid="account-context-plan"
      >
        {{ planLabel(planCode) }}
      </UBadge>
      <UBadge
        v-if="isTrialing"
        color="info"
        variant="subtle"
        data-testid="account-context-trial"
      >
        Em teste
      </UBadge>
      <UBadge
        v-if="accessMode !== 'full'"
        :color="accessMode === 'read_only' ? 'error' : 'warning'"
        variant="subtle"
        data-testid="account-context-access-mode"
      >
        {{ ACCESS_MODE_LABELS[accessMode] }}
      </UBadge>
    </div>
  </div>
</template>
