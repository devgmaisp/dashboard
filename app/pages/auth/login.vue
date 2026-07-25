<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'

definePageMeta({ layout: 'auth' })

useSeoMeta({ title: 'Entrar' })

const route = useRoute()
const { login } = useAuth()
const { landingAccount } = useAccounts()

const schema = z.object({
  email: z.string().min(1, 'Informe seu e-mail.').email('Informe um e-mail válido.'),
  password: z.string().min(1, 'Informe sua senha.')
})

type Schema = z.output<typeof schema>

const state = reactive<Schema>({ email: '', password: '' })
const loading = ref(false)
const errorMessage = ref<string | null>(null)

/** Deep-link intent captured by the auth middleware. */
const redirectTo = computed(() => {
  const target = route.query.redirect

  return typeof target === 'string' && target.startsWith('/') ? target : null
})

async function onSubmit(event: FormSubmitEvent<Schema>) {
  loading.value = true
  errorMessage.value = null

  try {
    const session = await login(event.data)

    if (!session.user?.email_verified) {
      return await navigateTo({
        path: '/auth/pending-verification',
        query: redirectTo.value ? { redirect: redirectTo.value } : undefined
      })
    }

    if (redirectTo.value) {
      return await navigateTo(redirectTo.value)
    }

    const account = session.currentAccount ?? landingAccount.value

    return await navigateTo(account ? `/accounts/${account.slug}` : '/accounts')
  } catch (error) {
    const failure = apiError(error)

    errorMessage.value = failure.status === 422
      ? (firstFieldError(failure, 'email') ?? 'E-mail ou senha inválidos.')
      : failure.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UCard data-testid="login-page">
    <template #header>
      <h1 class="text-lg font-semibold">
        Entrar na sua conta
      </h1>
      <p class="text-sm text-muted">
        Use o e-mail e a senha cadastrados.
      </p>
    </template>

    <UAlert
      v-if="redirectTo"
      color="info"
      variant="subtle"
      class="mb-4"
      icon="i-lucide-link"
      role="status"
      title="Entre para continuar"
      description="Depois de entrar, você volta para a página que tentou abrir."
      data-testid="login-deep-link-notice"
    />

    <UAlert
      v-if="errorMessage"
      color="error"
      variant="subtle"
      class="mb-4"
      role="alert"
      icon="i-lucide-circle-alert"
      :description="errorMessage"
      data-testid="login-error"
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
          data-testid="login-email"
        />
      </UFormField>

      <UFormField label="Senha" name="password" required>
        <UInput
          v-model="state.password"
          type="password"
          autocomplete="current-password"
          class="w-full"
          data-testid="login-password"
        />
      </UFormField>

      <UButton
        type="submit"
        block
        :loading="loading"
        data-testid="login-submit"
      >
        Entrar
      </UButton>
    </UForm>

    <template #footer>
      <div class="flex flex-col gap-2 text-sm">
        <ULink to="/auth/forgot-password" data-testid="login-forgot-link">
          Esqueci minha senha
        </ULink>
        <ULink to="/auth/register" data-testid="login-register-link">
          Criar uma conta
        </ULink>
      </div>
    </template>
  </UCard>
</template>
