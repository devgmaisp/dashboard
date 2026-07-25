<script setup lang="ts">
import type { ApiEnvelope, CustomRole } from '#shared/types/api'

const api = useApi()
const { currentSlug } = useAccounts()
const { roles, planAllows, roleAllows, isReadOnly, refresh } = useEntitlements()

useSeoMeta({ title: 'Funções personalizadas' })

const name = ref('')
const selectedPermissions = ref<string[]>(['member:view'])
const busy = ref(false)
const notice = ref<string | null>(null)
const errorMessage = ref<string | null>(null)
const canManage = computed(() => planAllows('roles.custom') && roleAllows('roles:manage') && !isReadOnly.value)
const permissionItems = ACCOUNT_PERMISSIONS.map(value => ({ label: capabilityLabel(value), value }))

async function createRole() {
  if (!currentSlug.value) {
    return
  }
  busy.value = true
  errorMessage.value = null
  try {
    await api.post<ApiEnvelope<CustomRole>>(`accounts/${currentSlug.value}/roles`, {
      name: name.value,
      permissions: selectedPermissions.value
    })
    name.value = ''
    selectedPermissions.value = ['member:view']
    notice.value = 'Função personalizada criada.'
    await refresh()
  } catch (error) {
    errorMessage.value = apiError(error).message
  } finally {
    busy.value = false
  }
}

async function removeRole(role: CustomRole) {
  if (!currentSlug.value) {
    return
  }
  try {
    await api.destroy(`accounts/${currentSlug.value}/roles/${role.id}`)
    notice.value = 'Função removida. Integrantes foram ajustados para a função padrão quando necessário.'
    await refresh()
  } catch (error) {
    errorMessage.value = apiError(error).message
  }
}
</script>

<template>
  <UDashboardPanel id="custom-roles">
    <template #header>
      <UDashboardNavbar title="Funções" />
    </template>
    <template #body>
      <div class="space-y-6" data-testid="custom-roles-page">
        <AccessAccountContextHeader title="Funções personalizadas" description="Defina permissões sem ultrapassar a sua própria autoridade." />
        <AccessAccountStateBanner />
        <AccessLockedCapability
          v-if="!planAllows('roles.custom')"
          capability="roles.custom"
          required-plan="premium"
          title="Funções personalizadas exigem o plano Premium"
          testid="custom-roles-locked"
        />
        <AccessRoleDenied v-else-if="!roleAllows('roles:manage')" required-role="admin" action="a gestão de funções" />
        <template v-else>
          <UAlert
            v-if="notice"
            color="success"
            variant="subtle"
            role="status"
            :description="notice"
          />
          <UAlert
            v-if="errorMessage"
            color="error"
            variant="subtle"
            role="alert"
            :description="errorMessage"
          />
          <UCard v-if="canManage">
            <template #header>
              <h2 class="font-semibold">
                Nova função
              </h2>
            </template>
            <form class="space-y-4" @submit.prevent="createRole">
              <UFormField label="Nome da função" required>
                <UInput v-model="name" required data-testid="custom-role-name" />
              </UFormField>
              <UFormField label="Permissões">
                <div class="grid gap-2 sm:grid-cols-2">
                  <UCheckbox
                    v-for="permission in permissionItems"
                    :key="permission.value"
                    v-model="selectedPermissions"
                    :value="permission.value"
                    :label="permission.label"
                  />
                </div>
              </UFormField>
              <UButton type="submit" :loading="busy" data-testid="custom-role-submit">
                Criar função
              </UButton>
            </form>
          </UCard>
          <UCard>
            <template #header>
              <h2 class="font-semibold">
                Funções existentes
              </h2>
            </template>
            <ul class="divide-y divide-default" data-testid="custom-role-list">
              <li v-for="role in roles" :key="role.id" class="flex items-center gap-3 py-3">
                <div class="flex-1">
                  <p class="font-medium">
                    {{ role.name }}
                  </p>
                  <p class="text-sm text-muted">
                    {{ role.permissions.map(capabilityLabel).join(', ') || 'Sem permissões' }}
                  </p>
                </div>
                <UBadge :color="role.is_active ? 'success' : 'neutral'">
                  {{ role.is_active ? 'Ativa' : 'Preservada' }}
                </UBadge>
                <UButton
                  v-if="canManage"
                  color="error"
                  variant="ghost"
                  @click="removeRole(role)"
                >
                  Excluir
                </UButton>
              </li>
            </ul>
          </UCard>
        </template>
      </div>
    </template>
  </UDashboardPanel>
</template>
