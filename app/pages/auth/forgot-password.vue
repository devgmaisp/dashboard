<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'

definePageMeta({ layout: 'auth' })

useSeoMeta({ title: 'Recuperar senha' })

const schema = z.object({
  email: z.string().min(1, 'Informe seu e-mail.').email('Informe um e-mail válido.')
})

type Schema = z.output<typeof schema>

const state = reactive<Schema>({ email: '' })
const loading = ref(false)
const sent = ref(false)
const feedback = ref('')
const errorMessage = ref<string | null>(null)

async function onSubmit(event: FormSubmitEvent<Schema>) {
  loading.value = true
  errorMessage.value = null

  try {
    const response = await $fetch<{ message: string }>('/api/auth/forgot-password', {
      method: 'POST',
      body: event.data
    })

    sent.value = true
    feedback.value = response.message
  } catch (error) {
    const failure = apiError(error)

    errorMessage.value = failure.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UCard data-testid="forgot-password-page">
    <template #header>
      <h1 class="text-lg font-semibold">
        Recuperar acesso
      </h1>
      <p class="text-sm text-muted">
        Enviaremos um link de redefinição para o seu e-mail.
      </p>
    </template>

    <UAlert
      v-if="sent"
      color="success"
      variant="subtle"
      class="mb-4"
      role="status"
      icon="i-lucide-mail-check"
      title="Verifique seu e-mail"
      :description="feedback"
      data-testid="forgot-password-sent"
    />

    <UAlert
      v-if="errorMessage"
      color="error"
      variant="subtle"
      class="mb-4"
      role="alert"
      icon="i-lucide-circle-alert"
      :description="errorMessage"
      data-testid="forgot-password-error"
    />

    <UForm
      :schema="schema"
      :state="state"
      class="space-y-4"
      @submit="onSubmit"
    >
      <UFormField label="E-mail" name="email" required>
        <UInput
          v-model="state.email"
          type="email"
          autocomplete="email"
          class="w-full"
          data-testid="forgot-password-email"
        />
      </UFormField>

      <UButton
        type="submit"
        block
        :loading="loading"
        data-testid="forgot-password-submit"
      >
        Enviar link de redefinição
      </UButton>
    </UForm>

    <template #footer>
      <ULink to="/auth/login" class="text-sm" data-testid="forgot-password-login-link">
        Voltar para o login
      </ULink>
    </template>
  </UCard>
</template>
