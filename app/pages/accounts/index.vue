<script setup lang="ts">
useSeoMeta({ title: 'Suas contas' })

const { accounts, personalAccount, organizationAccounts } = useAccounts()
const { recoverableAccounts, refresh } = useAuth()
const api = useApi()
const restoreError = ref<string | null>(null)

async function restoreAccount(slug: string) {
  restoreError.value = null
  try {
    await api.post(`accounts/${slug}/restore`)
    await refresh()
    await navigateTo(`/accounts/${slug}`)
  } catch (error) {
    restoreError.value = apiError(error).message
  }
}
</script>

<template>
  <UDashboardPanel id="accounts">
    <template #header>
      <UDashboardNavbar title="Suas contas">
        <template #right>
          <UButton to="/accounts/nova" icon="i-lucide-circle-plus" data-testid="create-account-cta">
            Criar organização
          </UButton>
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="space-y-6" data-testid="accounts-page">
        <UAlert
          v-if="recoverableAccounts.length"
          color="warning"
          variant="subtle"
          role="alert"
          icon="i-lucide-archive-restore"
          title="Você tem contas na janela de exclusão"
          description="Os dados destas contas continuam preservados e podem ser restaurados pelo Proprietário antes da data de expurgo."
          data-testid="recoverable-accounts-notice"
        />
        <UAlert
          v-if="restoreError"
          color="error"
          variant="subtle"
          role="alert"
          :description="restoreError"
        />
        <UCard v-for="account in recoverableAccounts" :key="account.id" :data-testid="`recoverable-account-${account.slug}`">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p class="font-medium">
                {{ account.name }}
              </p>
              <p class="text-sm text-muted">
                Dados preservados até {{ formatLongDate(account.purge_at) }}.
              </p>
            </div>
            <UButton :data-testid="`restore-account-${account.slug}`" @click="restoreAccount(account.slug)">
              Restaurar conta
            </UButton>
          </div>
        </UCard>

        <section v-if="personalAccount">
          <h2 class="text-sm font-semibold text-muted uppercase mb-2">
            Conta pessoal
          </h2>
          <UCard :data-testid="`account-card-${personalAccount.slug}`">
            <div class="flex items-center justify-between gap-4">
              <div>
                <p class="font-medium">
                  {{ personalAccount.name }}
                </p>
                <p class="text-sm text-muted">
                  {{ accountTypeLabel(true) }} · {{ roleLabel(personalAccount.role, personalAccount.role_label) }} · {{ planLabel(personalAccount.plan_code) }}
                </p>
              </div>
              <UButton :to="`/accounts/${personalAccount.slug}`" color="neutral" variant="subtle">
                Abrir
              </UButton>
            </div>
          </UCard>
        </section>

        <section>
          <h2 class="text-sm font-semibold text-muted uppercase mb-2">
            Organizações
          </h2>

          <p
            v-if="!organizationAccounts.length"
            class="text-sm text-muted"
            data-testid="no-organizations"
          >
            Você ainda não participa de nenhuma organização. Crie uma para convidar outras pessoas.
          </p>

          <div v-else class="grid gap-3 sm:grid-cols-2">
            <UCard
              v-for="account in organizationAccounts"
              :key="account.slug"
              :data-testid="`account-card-${account.slug}`"
            >
              <div class="flex items-center justify-between gap-4">
                <div>
                  <p class="font-medium">
                    {{ account.name }}
                  </p>
                  <p class="text-sm text-muted">
                    {{ accountTypeLabel(false) }} · {{ roleLabel(account.role, account.role_label) }} · {{ planLabel(account.plan_code) }}
                  </p>
                </div>
                <UButton :to="`/accounts/${account.slug}`" color="neutral" variant="subtle">
                  Abrir
                </UButton>
              </div>
            </UCard>
          </div>
        </section>

        <p class="text-sm text-muted" data-testid="accounts-count">
          {{ accounts.length }} conta(s) disponíveis.
        </p>
      </div>
    </template>
  </UDashboardPanel>
</template>
