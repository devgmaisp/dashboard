<script setup lang="ts">
import type { NuxtError } from '#app'
import { pt_br as ptBr } from '@nuxt/ui/locale'

const props = defineProps<{
  error: NuxtError
}>()

const TITLES: Record<number, string> = {
  401: 'Sessão expirada',
  403: 'Acesso não permitido',
  404: 'Página não encontrada',
  422: 'Não foi possível concluir',
  429: 'Muitas tentativas',
  500: 'Erro inesperado'
}

const status = computed(() => props.error?.statusCode ?? 500)
const title = computed(() => TITLES[status.value] ?? 'Erro inesperado')

/**
 * Only the domain message from the API is surfaced; transport details and
 * stack traces are never rendered to the customer.
 */
const description = computed(() => {
  const payload = props.error?.data as { message?: string } | string | undefined

  if (payload && typeof payload === 'object' && typeof payload.message === 'string') {
    return payload.message
  }

  return status.value === 404
    ? 'O endereço acessado não existe ou você não tem acesso a ele.'
    : 'Algo deu errado ao falar com o servidor. Tente novamente em instantes.'
})

useHead({ htmlAttrs: { lang: 'pt-BR' } })

useSeoMeta({
  title: title.value,
  description: description.value
})
</script>

<template>
  <UApp :locale="ptBr">
    <div
      class="min-h-screen flex items-center justify-center p-6"
      data-testid="error-page"
    >
      <div class="max-w-lg w-full text-center space-y-4">
        <p class="text-sm text-muted" data-testid="error-status">
          Erro {{ status }}
        </p>
        <h1 class="text-2xl font-semibold" data-testid="error-title">
          {{ title }}
        </h1>
        <p class="text-muted" data-testid="error-message">
          {{ description }}
        </p>
        <div class="flex justify-center gap-2 pt-2">
          <UButton
            to="/"
            color="primary"
            data-testid="error-home"
            @click="clearError({ redirect: '/' })"
          >
            Voltar para o início
          </UButton>
          <UButton
            v-if="status === 401"
            to="/auth/login"
            color="neutral"
            variant="subtle"
            data-testid="error-login"
          >
            Entrar novamente
          </UButton>
        </div>
      </div>
    </div>
  </UApp>
</template>
