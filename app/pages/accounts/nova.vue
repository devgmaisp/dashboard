<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'

useSeoMeta({ title: 'Criar organização' })

const { createOrganization } = useAccounts()
const { refresh, user } = useAuth()

const schema = z.object({
  name: z.string().trim().min(1, 'Informe o nome da organização.').max(255, 'Nome muito longo.')
})

type Schema = z.output<typeof schema>

const state = reactive<Schema>({ name: '' })
const loading = ref(false)
const errorMessage = ref<string | null>(null)

/** Once the free trial is consumed, further accounts start on Conta Simples. */
const trialConsumed = computed(() => Boolean(user.value?.trial_consumed_at))

async function onSubmit(event: FormSubmitEvent<Schema>) {
  loading.value = true
  errorMessage.value = null

  try {
    const account = await createOrganization(event.data.name)

    await refresh()
    await navigateTo(`/accounts/${account.slug}`)
  } catch (error) {
    errorMessage.value = apiError(error).message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UDashboardPanel id="create-account">
    <template #header>
      <UDashboardNavbar title="Criar conta de organização" />
    </template>

    <template #body>
      <div class="max-w-xl space-y-4" data-testid="create-account-page">
        <UAlert
          v-if="trialConsumed"
          color="info"
          variant="subtle"
          role="status"
          icon="i-lucide-info"
          title="Esta conta começa na Conta Simples"
          description="Seu período de teste gratuito já foi usado, então novas contas começam na Conta Simples. Contrate um plano pago para liberar a área de produto."
          data-testid="trial-consumed-notice"
        />

        <UAlert
          v-if="errorMessage"
          color="error"
          variant="subtle"
          role="alert"
          icon="i-lucide-circle-alert"
          :description="errorMessage"
          data-testid="create-account-error"
        />

        <UForm
          :schema="schema"
          :state="state"
          class="space-y-4"
          @submit="onSubmit"
        >
          <UFormField label="Nome da organização" name="name" required>
            <UInput
              v-model="state.name"
              class="w-full"
              data-testid="create-account-name"
            />
          </UFormField>

          <UButton
            type="submit"
            :loading="loading"
            data-testid="create-account-submit"
          >
            Criar organização
          </UButton>
        </UForm>
      </div>
    </template>
  </UDashboardPanel>
</template>
