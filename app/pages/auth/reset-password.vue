<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'

definePageMeta({ layout: 'auth' })

useSeoMeta({ title: 'Definir nova senha' })

const route = useRoute()

const schema = z.object({
  password: z.string().min(8, 'A senha deve ter ao menos 8 caracteres.'),
  password_confirmation: z.string().min(1, 'Confirme a nova senha.')
}).refine(data => data.password === data.password_confirmation, {
  message: 'As senhas não conferem.',
  path: ['password_confirmation']
})

type Schema = z.output<typeof schema>

const state = reactive<Schema>({ password: '', password_confirmation: '' })
const loading = ref(false)
const done = ref(false)
const errorMessage = ref<string | null>(null)

const token = computed(() => String(route.query.token ?? ''))
const email = computed(() => String(route.query.email ?? ''))
const hasLink = computed(() => token.value !== '' && email.value !== '')

async function onSubmit(event: FormSubmitEvent<Schema>) {
  loading.value = true
  errorMessage.value = null

  try {
    await $fetch('/api/auth/reset-password', {
      method: 'POST',
      body: {
        token: token.value,
        email: email.value,
        password: event.data.password,
        password_confirmation: event.data.password_confirmation
      }
    })

    done.value = true
  } catch (error) {
    errorMessage.value = apiError(error).message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <UCard data-testid="reset-password-page">
    <template #header>
      <h1 class="text-lg font-semibold">
        Definir nova senha
      </h1>
      <p v-if="hasLink" class="text-sm text-muted" data-testid="reset-password-email">
        Redefinindo a senha de {{ email }}.
      </p>
    </template>

    <UAlert
      v-if="!hasLink"
      color="warning"
      variant="subtle"
      role="alert"
      icon="i-lucide-triangle-alert"
      title="Link incompleto"
      description="Abra o link de redefinição diretamente do e-mail que enviamos."
      data-testid="reset-password-invalid-link"
    />

    <template v-else-if="done">
      <UAlert
        color="success"
        variant="subtle"
        role="status"
        icon="i-lucide-circle-check"
        title="Senha alterada"
        description="Sua senha foi redefinida e todas as sessões anteriores foram encerradas. Entre novamente com a nova senha."
        data-testid="reset-password-success"
      />
      <UButton
        to="/auth/login"
        block
        class="mt-4"
        data-testid="reset-password-login"
      >
        Ir para o login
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
        data-testid="reset-password-error"
      />

      <UForm
        :schema="schema"
        :state="state"
        class="space-y-4"
        @submit="onSubmit"
      >
        <UFormField label="Nova senha" name="password" required>
          <UInput
            v-model="state.password"
            type="password"
            autocomplete="new-password"
            class="w-full"
            data-testid="reset-password-input"
          />
        </UFormField>

        <UFormField label="Confirmar nova senha" name="password_confirmation" required>
          <UInput
            v-model="state.password_confirmation"
            type="password"
            autocomplete="new-password"
            class="w-full"
            data-testid="reset-password-confirmation"
          />
        </UFormField>

        <UButton
          type="submit"
          block
          :loading="loading"
          data-testid="reset-password-submit"
        >
          Redefinir senha
        </UButton>
      </UForm>
    </template>
  </UCard>
</template>
