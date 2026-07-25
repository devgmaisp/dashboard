<script setup lang="ts">
const api = useApi()
const { currentSlug } = useAccounts()
const { planAllows, roleAllows, isReadOnly } = useEntitlements()

useSeoMeta({ title: 'Área de trabalho' })

const workspaceMessage = ref('Área de trabalho disponível.')
const exportMessage = ref<string | null>(null)
const canUseProduct = computed(() => planAllows('product.workspace') && roleAllows('product:use'))

if (canUseProduct.value && currentSlug.value && !isReadOnly.value) {
  const response = await api.get<{ data: { message: string } }>(`accounts/${currentSlug.value}/workspace`).catch(() => null)
  workspaceMessage.value = response?.data.message ?? workspaceMessage.value
}

async function exportData() {
  if (!currentSlug.value) {
    return
  }
  try {
    await api.post(`accounts/${currentSlug.value}/export`)
    exportMessage.value = 'Exportação iniciada. Você será avisado quando o arquivo estiver pronto.'
  } catch (error) {
    exportMessage.value = apiError(error).message
  }
}
</script>

<template>
  <UDashboardPanel id="workspace">
    <template #header>
      <UDashboardNavbar title="Área de trabalho" />
    </template>
    <template #body>
      <div class="space-y-6" data-testid="workspace-page">
        <AccessAccountContextHeader title="Área de trabalho" description="Exemplo de área protegida por função e plano." />
        <AccessAccountStateBanner />

        <AccessLockedCapability
          v-if="!planAllows('product.workspace')"
          capability="product.workspace"
          testid="workspace-plan-locked"
        />
        <AccessRoleDenied
          v-else-if="!roleAllows('product:use')"
          required-role="member"
          action="o uso da área de trabalho"
          testid="workspace-role-denied"
        />
        <UCard v-else data-testid="workspace-content">
          <template #header>
            <h2 class="font-semibold">
              {{ isReadOnly ? 'Dados preservados em somente leitura' : workspaceMessage }}
            </h2>
          </template>
          <p class="text-sm text-muted">
            {{ isReadOnly
              ? 'Você pode consultar os dados existentes, mas nenhuma alteração será aceita enquanto houver cobrança em atraso.'
              : 'Este espaço representa as funcionalidades do produto que serão adicionadas sobre o scaffold.' }}
          </p>
          <template #footer>
            <UButton
              v-if="!isReadOnly && roleAllows('export:run') && planAllows('export.data')"
              variant="soft"
              data-testid="workspace-export"
              @click="exportData"
            >
              Exportar dados
            </UButton>
            <p v-if="exportMessage" class="mt-2 text-sm" role="status">
              {{ exportMessage }}
            </p>
          </template>
        </UCard>
      </div>
    </template>
  </UDashboardPanel>
</template>
