<script setup lang="ts">
import type { AccountInvitation, AccountMember, ApiEnvelope } from '#shared/types/api'

const api = useApi()
const { currentAccount, currentSlug, personalAccount, leave } = useAccounts()
const { refresh: refreshAuth, user } = useAuth()
const { roleAllows, roles, isReadOnly } = useEntitlements()

useSeoMeta({ title: 'Integrantes' })

const members = ref<AccountMember[]>([])
const invitations = ref<AccountInvitation[]>([])
const email = ref('')
const inviteRole = ref('member')
const busy = ref(false)
const notice = ref<string | null>(null)
const errorMessage = ref<string | null>(null)

const canManageMembers = computed(() => roleAllows('member:update') && !isReadOnly.value)
const canInvite = computed(() => roleAllows('invitation:create') && !isReadOnly.value && !currentAccount.value?.is_personal)
const roleItems = computed(() => [
  ...ASSIGNABLE_BASE_ROLES.map(value => ({ label: roleLabel(value), value })),
  ...roles.value.filter(role => role.is_active).map(role => ({ label: role.name, value: role.name }))
])

async function loadPeople() {
  if (!currentSlug.value) {
    return
  }

  const [memberResponse, invitationResponse] = await Promise.all([
    api.get<ApiEnvelope<AccountMember[]>>(`accounts/${currentSlug.value}/members`),
    api.get<ApiEnvelope<AccountInvitation[]>>(`accounts/${currentSlug.value}/invitations`)
  ])
  members.value = memberResponse.data
  invitations.value = invitationResponse.data
}

await useAsyncData(`people:${currentSlug.value}`, loadPeople, { watch: [currentSlug] })

async function run(action: () => Promise<unknown>, success: string) {
  busy.value = true
  errorMessage.value = null
  try {
    await action()
    notice.value = success
    await loadPeople()
  } catch (error) {
    errorMessage.value = apiError(error).message
  } finally {
    busy.value = false
  }
}

async function invite() {
  await run(
    () => api.post(`accounts/${currentSlug.value}/invitations`, { email: email.value, role: inviteRole.value }),
    'Convite enviado.'
  )
  email.value = ''
}

async function changeRole(member: AccountMember, role: string) {
  await run(
    () => api.patch(`accounts/${currentSlug.value}/members/${member.user_id}`, { role }),
    'Função atualizada.'
  )
}

async function remove(member: AccountMember) {
  await run(
    () => api.destroy(`accounts/${currentSlug.value}/members/${member.user_id}`),
    'Integrante removido.'
  )
}

async function revoke(invitation: AccountInvitation) {
  await run(
    () => api.destroy(`accounts/${currentSlug.value}/invitations/${invitation.id}`),
    'Convite revogado.'
  )
}

async function leaveAccount() {
  if (!currentSlug.value) {
    return
  }
  busy.value = true
  errorMessage.value = null
  try {
    await leave(currentSlug.value)
    await refreshAuth()
    await navigateTo(personalAccount.value ? `/accounts/${personalAccount.value.slug}` : '/accounts')
  } catch (error) {
    errorMessage.value = apiError(error).message
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <UDashboardPanel id="members">
    <template #header>
      <UDashboardNavbar title="Integrantes" />
    </template>
    <template #body>
      <div class="space-y-6" data-testid="members-page">
        <AccessAccountContextHeader title="Integrantes e convites" description="Pessoas e funções da conta ativa." />
        <AccessAccountStateBanner />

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
        <UAlert
          v-if="!canManageMembers"
          color="neutral"
          variant="subtle"
          role="status"
          title="Visualização somente leitura"
          description="Sua função permite consultar integrantes, mas os controles de alteração ficam ocultos."
          data-testid="members-read-only"
        />

        <UCard v-if="canInvite" data-testid="invite-form">
          <template #header>
            <h2 class="font-semibold">
              Convidar pessoa
            </h2>
          </template>
          <form class="grid gap-3 sm:grid-cols-[1fr_12rem_auto]" @submit.prevent="invite">
            <UFormField label="E-mail" required>
              <UInput
                v-model="email"
                type="email"
                required
                data-testid="invite-email"
              />
            </UFormField>
            <UFormField label="Função" required>
              <USelect v-model="inviteRole" :items="roleItems" data-testid="invite-role" />
            </UFormField>
            <UButton
              type="submit"
              class="self-end"
              :loading="busy"
              data-testid="invite-submit"
            >
              Enviar convite
            </UButton>
          </form>
        </UCard>

        <UCard>
          <template #header>
            <h2 class="font-semibold">
              Pessoas
            </h2>
          </template>
          <ul class="divide-y divide-default" data-testid="members-list">
            <li v-for="member in members" :key="member.user_id" class="flex flex-wrap items-center gap-3 py-3">
              <div class="min-w-0 flex-1">
                <p class="font-medium">
                  {{ member.name }}
                </p>
                <p class="text-sm text-muted">
                  {{ member.email }} · {{ member.role_label }}
                </p>
              </div>
              <template v-if="canManageMembers && member.role !== 'owner'">
                <USelect
                  :model-value="member.role"
                  :items="roleItems"
                  :aria-label="`Alterar função de ${member.name}`"
                  :data-testid="`member-role-${member.user_id}`"
                  @update:model-value="value => changeRole(member, String(value))"
                />
                <UButton
                  color="error"
                  variant="ghost"
                  :data-testid="`member-remove-${member.user_id}`"
                  @click="remove(member)"
                >
                  Remover
                </UButton>
              </template>
            </li>
          </ul>
        </UCard>

        <UCard v-if="invitations.length">
          <template #header>
            <h2 class="font-semibold">
              Convites pendentes
            </h2>
          </template>
          <ul class="divide-y divide-default" data-testid="invitations-list">
            <li v-for="invitation in invitations" :key="invitation.id" class="flex items-center gap-3 py-3">
              <div class="flex-1">
                <p>{{ invitation.email }}</p>
                <p class="text-sm text-muted">
                  {{ roleLabel(invitation.role) }} · vence em {{ formatDate(invitation.expires_at) }}
                </p>
              </div>
              <UButton
                v-if="canInvite"
                color="error"
                variant="ghost"
                :data-testid="`invitation-revoke-${invitation.id}`"
                @click="revoke(invitation)"
              >
                Revogar
              </UButton>
            </li>
          </ul>
        </UCard>

        <UButton
          v-if="!currentAccount?.is_personal && members.some(member => member.user_id === user?.id && member.role !== 'owner')"
          color="error"
          variant="soft"
          data-testid="leave-account"
          @click="leaveAccount"
        >
          Sair desta organização
        </UButton>
      </div>
    </template>
  </UDashboardPanel>
</template>
