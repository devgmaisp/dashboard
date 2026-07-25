<script setup lang="ts">
const api = useApi()
const { currentAccount, currentSlug } = useAccounts()
const { refresh } = useAuth()
const { roleAllows, isReadOnly } = useEntitlements()

useSeoMeta({ title: 'Configurações da conta' })

const busy = ref(false)
const errorMessage = ref<string | null>(null)

async function deleteAccount() {
  if (!currentSlug.value || !confirm('Excluir esta conta? Ela ficará inativa e poderá ser restaurada por 30 dias.')) {
    return
  }
  busy.value = true
  errorMessage.value = null
  try {
    await api.destroy(`accounts/${currentSlug.value}`)
    await refresh()
    await navigateTo('/accounts')
  } catch (error) {
    errorMessage.value = apiError(error).message
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <UDashboardPanel id="account-settings">
    <template #header>
      <UDashboardNavbar title="Configurações" />
    </template>
    <template #body>
      <div class="max-w-3xl space-y-6" data-testid="account-settings-page">
        <AccessAccountContextHeader title="Configurações da conta" description="Identidade, tipo e ciclo de vida da conta ativa." />
        <AccessAccountStateBanner />
        <UAlert
          v-if="errorMessage"
          color="error"
          variant="subtle"
          role="alert"
          :description="errorMessage"
        />

        <UCard>
          <template #header>
            <h2 class="font-semibold">
              Dados da conta
            </h2>
          </template>
          <dl class="grid gap-4 sm:grid-cols-2">
            <div>
              <dt class="text-sm text-muted">
                Nome
              </dt><dd class="font-medium" data-testid="settings-account-name">
                {{ currentAccount?.name }}
              </dd>
            </div>
            <div>
              <dt class="text-sm text-muted">
                Tipo
              </dt><dd class="font-medium">
                {{ accountTypeLabel(currentAccount?.is_personal ?? false) }}
              </dd>
            </div>
            <div>
              <dt class="text-sm text-muted">
                Identificador
              </dt><dd class="font-mono text-sm">
                {{ currentAccount?.slug }}
              </dd>
            </div>
            <div>
              <dt class="text-sm text-muted">
                Sua função
              </dt><dd class="font-medium">
                {{ roleLabel(currentAccount?.role, currentAccount?.role_label) }}
              </dd>
            </div>
          </dl>
          <template #footer>
            <p class="text-sm text-muted">
              A API atual permite consultar estes dados; alterações de nome serão oferecidas quando o endpoint de atualização estiver disponível.
            </p>
          </template>
        </UCard>

        <UCard v-if="roleAllows('account:delete')">
          <template #header>
            <h2 class="font-semibold text-error">
              Zona de perigo
            </h2>
          </template>
          <UAlert
            v-if="isReadOnly"
            color="warning"
            variant="subtle"
            title="Alterações bloqueadas"
            description="Regularize a cobrança antes de alterar o ciclo de vida da conta."
          />
          <AccountDeletionPanel v-else :account-slug="currentSlug ?? ''" @deleted="deleteAccount" />
          <p v-if="busy" class="mt-2 text-sm" role="status">
            Processando solicitação…
          </p>
        </UCard>
        <AccessRoleDenied v-else required-role="owner" action="a exclusão da conta" />
      </div>
    </template>
  </UDashboardPanel>
</template>
