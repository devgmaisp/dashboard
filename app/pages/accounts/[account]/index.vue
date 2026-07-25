<script setup lang="ts">
import type { ApiAccount, ApiEnvelope } from '#shared/types/api'

const api = useApi()
const { currentAccount, currentSlug } = useAccounts()
const { snapshot, capabilities, quotas, isOwner, roleAllows } = useEntitlements()

useSeoMeta({ title: () => `Visão geral · ${currentAccount.value?.name ?? ''}` })

interface AccountShowMeta {
  members_count: number
  pending_invitations_count: number
  first_run: boolean
  first_run_message: string | null
}

const { data: overview } = await useAsyncData(
  `account-overview:${currentSlug.value}`,
  () => api.get<ApiEnvelope<ApiAccount> & { meta: AccountShowMeta }>(`accounts/${currentSlug.value}`),
  { watch: [currentSlug] }
)

const capabilityRows = computed(() => Object.entries(capabilities.value).map(([key, enabled]) => ({ key, enabled })))
const quotaRows = computed(() => Object.entries(quotas.value).map(([key, value]) => ({ key, value })))
</script>

<template>
  <UDashboardPanel id="account-overview">
    <template #header>
      <UDashboardNavbar :title="currentAccount?.name ?? 'Conta'">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="space-y-6" data-testid="account-overview-page">
        <AccessAccountContextHeader
          title="Visão geral"
          description="Resumo da conta ativa, do seu papel e do que o plano atual libera."
        />

        <AccessAccountStateBanner />

        <UAlert
          v-if="overview?.meta?.first_run"
          color="neutral"
          variant="subtle"
          role="status"
          icon="i-lucide-sparkles"
          title="Comece por aqui"
          description="Esta conta ainda está vazia. Convide pessoas ou abra a área de trabalho para começar."
          data-testid="first-run-notice"
        />

        <div class="grid gap-4 sm:grid-cols-3">
          <UCard data-testid="overview-plan-card">
            <p class="text-sm text-muted">
              Plano
            </p>
            <p class="text-lg font-semibold">
              {{ planLabel(snapshot.plan_code) }}
            </p>
          </UCard>

          <UCard data-testid="overview-access-card">
            <p class="text-sm text-muted">
              Modo de acesso
            </p>
            <p class="text-lg font-semibold">
              {{ ACCESS_MODE_LABELS[snapshot.access_mode] }}
            </p>
          </UCard>

          <UCard data-testid="overview-members-card">
            <p class="text-sm text-muted">
              Integrantes
            </p>
            <p class="text-lg font-semibold">
              {{ overview?.meta?.members_count ?? 1 }}
            </p>
          </UCard>
        </div>

        <UCard data-testid="overview-entitlements">
          <template #header>
            <h2 class="font-semibold">
              O que o plano inclui
            </h2>
          </template>

          <ul class="space-y-2">
            <li
              v-for="row in capabilityRows"
              :key="row.key"
              class="flex items-center gap-2 text-sm"
              :data-testid="`capability-${row.key}`"
              :data-enabled="row.enabled ? 'true' : 'false'"
            >
              <UIcon
                :name="row.enabled ? 'i-lucide-circle-check' : 'i-lucide-circle-slash'"
                :class="row.enabled ? 'text-success' : 'text-muted'"
                aria-hidden="true"
              />
              <span>{{ capabilityLabel(row.key) }}</span>
              <span class="sr-only">{{ row.enabled ? 'incluído' : 'não incluído' }}</span>
            </li>
          </ul>

          <template v-if="quotaRows.length" #footer>
            <dl class="grid gap-2 sm:grid-cols-3">
              <div
                v-for="row in quotaRows"
                :key="row.key"
                :data-testid="`quota-${row.key}`"
              >
                <dt class="text-xs text-muted">
                  {{ quotaLabel(row.key) }}
                </dt>
                <dd class="text-sm font-medium">
                  {{ quotaValueLabel(row.value) }}
                </dd>
              </div>
            </dl>
          </template>
        </UCard>

        <div class="flex flex-wrap gap-2">
          <UButton
            :to="`/accounts/${currentSlug}/produto`"
            color="neutral"
            variant="subtle"
            data-testid="overview-open-product"
          >
            Abrir área de trabalho
          </UButton>
          <UButton
            v-if="roleAllows('member:view')"
            :to="`/accounts/${currentSlug}/integrantes`"
            color="neutral"
            variant="subtle"
            data-testid="overview-open-members"
          >
            Ver integrantes
          </UButton>
          <UButton
            v-if="isOwner"
            :to="`/accounts/${currentSlug}/faturamento`"
            color="neutral"
            variant="subtle"
            data-testid="overview-open-billing"
          >
            Ver faturamento
          </UButton>
        </div>
      </div>
    </template>
  </UDashboardPanel>
</template>
