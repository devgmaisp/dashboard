<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'

definePageMeta({ layout: 'auth' })

useSeoMeta({ title: 'Criar conta' })

const route = useRoute()
const { register } = useAuth()

const schema = z.object({
  name: z.string().min(1, 'Informe seu nome.'),
  email: z.string().min(1, 'Informe seu e-mail.').email('Informe um e-mail válido.'),
  password: z.string().min(8, 'A senha deve ter ao menos 8 caracteres.'),
  password_confirmation: z.string().min(1, 'Confirme a senha.')
}).refine(data => data.password === data.password_confirmation, {
  message: 'As senhas não conferem.',
  path: ['password_confirmation']
})

type Schema = z.output<typeof schema>

const state = reactive<Schema>({ name: '', email: '', password: '', password_confirmation: '' })
const loading = ref(false)
const errorMessage = ref<string | null>(null)
const fieldErrors = ref<Record<string, string[]>>({})

const redirectTo = computed(() => {
  const target = route.query.redirect

  return typeof target === 'string' && target.startsWith('/') ? target : null
})

async function onSubmit(event: FormSubmitEvent<Schema>) {
  loading.value = true
  errorMessage.value = null
  fieldErrors.value = {}

  try {
    await register(event.data)

    await navigateTo({
      path: '/auth/pending-verification',
      query: redirectTo.value ? { redirect: redirectTo.value } : undefined
    })
  } catch (error) {
    const failure = apiError(error)

    fieldErrors.value = failure.errors
    errorMessage.value = firstFieldError(failure, 'email') ?? failure.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UCard data-testid="register-page">
    <template #header>
      <h1 class="text-lg font-semibold">
        Criar sua conta
      </h1>
      <p class="text-sm text-muted" data-testid="register-no-document-notice">
        Precisamos apenas de nome, e-mail e senha. CPF ou CNPJ só serão pedidos se você contratar um plano pago.
      </p>
    </template>

    <UAlert
      v-if="errorMessage"
      color="error"
      variant="subtle"
      class="mb-4"
      role="alert"
      icon="i-lucide-circle-alert"
      :description="errorMessage"
      data-testid="register-error"
    />

    <UForm
      :schema="schema"
      :state="state"
      class="space-y-4"
      @submit="onSubmit"
    >
      <UFormField label="Nome" name="name" required>
        <UInput
          v-model="state.name"
          autocomplete="name"
          class="w-full"
          data-testid="register-name"
        />
      </UFormField>

      <UFormField
        label="E-mail"
        name="email"
        required
        :error="fieldErrors.email?.[0]"
      >
        <UInput
          v-model="state.email"
          type="email"
          autocomplete="email"
          class="w-full"
          data-testid="register-email"
        />
      </UFormField>

      <UFormField
        label="Senha"
        name="password"
        required
        hint="Mínimo de 8 caracteres"
        :error="fieldErrors.password?.[0]"
      >
        <UInput
          v-model="state.password"
          type="password"
          autocomplete="new-password"
          class="w-full"
          data-testid="register-password"
        />
      </UFormField>

      <UFormField label="Confirmar senha" name="password_confirmation" required>
        <UInput
          v-model="state.password_confirmation"
          type="password"
          autocomplete="new-password"
          class="w-full"
          data-testid="register-password-confirmation"
        />
      </UFormField>

      <UButton
        type="submit"
        block
        :loading="loading"
        data-testid="register-submit"
      >
        Criar conta
      </UButton>
    </UForm>

    <template #footer>
      <ULink to="/auth/login" class="text-sm" data-testid="register-login-link">
        Já tenho uma conta
      </ULink>
    </template>
  </UCard>
</template>
