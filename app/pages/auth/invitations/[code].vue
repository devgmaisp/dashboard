<script setup lang="ts">
import type { AccountMember, ApiEnvelope } from '#shared/types/api'

definePageMeta({ layout: 'auth' })

useSeoMeta({ title: 'Convite' })

const route = useRoute()
const api = useApi()
const { refresh } = useAuth()

const code = computed(() => String(route.params.code ?? ''))
const accepting = ref(false)
const accepted = ref(false)
const errorMessage = ref<string | null>(null)
const errorCode = ref<string | null>(null)
const acceptedAccountSlug = ref<string | null>(null)

async function accept() {
  accepting.value = true
  errorMessage.value = null
  errorCode.value = null

  try {
    const response = await api.post<ApiEnvelope<AccountMember | null> & { message: string, code?: string }>(
      `invitations/${code.value}/accept`
    )

    accepted.value = true

    const session = await refresh()
    const accountId = response.data?.account_id
    acceptedAccountSlug.value = session.accounts.find(account => account.id === accountId)?.slug ?? null
  } catch (error) {
    const failure = apiError(error)

    errorMessage.value = failure.message
    errorCode.value = failure.code
  } finally {
    accepting.value = false
  }
}
</script>

<template>
  <UCard data-testid="invitation-page">
    <template #header>
      <h1 class="text-lg font-semibold">
        Convite para uma organização
      </h1>
    </template>

    <template v-if="accepted">
      <UAlert
        color="success"
        variant="subtle"
        role="status"
        icon="i-lucide-circle-check"
        title="Convite aceito"
        description="Você agora faz parte desta conta de organização."
        data-testid="invitation-accepted"
      />
      <UButton
        v-if="acceptedAccountSlug"
        :to="`/accounts/${acceptedAccountSlug}`"
        block
        class="mt-4"
        data-testid="invitation-go-to-account"
      >
        Abrir a conta
      </UButton>
    </template>

    <template v-else>
      <UAlert
        v-if="errorMessage"
        color="error"
        variant="subtle"
        class="mb-4"
        role="alert"
        icon="i-lucide-circle-alert"
        :description="errorMessage"
        :data-error-code="errorCode ?? undefined"
        data-testid="invitation-error"
      />

      <p class="text-sm" data-testid="invitation-description">
        Você foi convidado para participar de uma conta de organização. Aceite para entrar com a função definida por quem convidou.
      </p>

      <UButton
        class="mt-4"
        block
        :loading="accepting"
        data-testid="invitation-accept"
        @click="accept"
      >
        Aceitar convite
      </UButton>
    </template>
  </UCard>
</template>
