<script setup lang="ts">
definePageMeta({ layout: 'auth' })

useSeoMeta({ title: 'Verificação de e-mail' })

const route = useRoute()
const { refresh } = useAuth()

const status = ref<'idle' | 'pending' | 'verified' | 'failed'>('idle')
const message = ref('')

const params = computed(() => ({
  id: String(route.query.id ?? ''),
  hash: String(route.query.hash ?? ''),
  expires: String(route.query.expires ?? ''),
  signature: String(route.query.signature ?? '')
}))

const hasSignedLink = computed(() => Object.values(params.value).every(value => value !== ''))

onMounted(async () => {
  if (!hasSignedLink.value) {
    return
  }

  status.value = 'pending'

  try {
    const response = await $fetch<{ message: string, verified?: boolean }>('/api/auth/verify-email', {
      method: 'POST',
      body: params.value
    })

    status.value = 'verified'
    message.value = response.message
    await refresh()
  } catch (error) {
    status.value = 'failed'
    message.value = apiError(error).message
  }
})
</script>

<template>
  <UCard data-testid="verify-email-page">
    <template #header>
      <h1 class="text-lg font-semibold">
        Verificação de e-mail
      </h1>
    </template>

    <div v-if="!hasSignedLink" data-testid="verify-email-instructions">
      <p class="text-sm">
        Abra o link enviado para o seu e-mail para confirmar seu endereço.
      </p>
    </div>

    <div v-else-if="status === 'pending'" data-testid="verify-email-loading">
      <p class="text-sm">
        Confirmando seu e-mail…
      </p>
    </div>

    <UAlert
      v-else-if="status === 'verified'"
      color="success"
      variant="subtle"
      role="status"
      icon="i-lucide-circle-check"
      title="E-mail confirmado"
      :description="message"
      data-testid="verify-email-success"
    />

    <UAlert
      v-else-if="status === 'failed'"
      color="error"
      variant="subtle"
      role="alert"
      icon="i-lucide-circle-alert"
      title="Não foi possível confirmar"
      :description="message"
      data-testid="verify-email-error"
    />

    <template #footer>
      <ULink to="/auth/login" class="text-sm" data-testid="verify-email-login-link">
        Ir para o login
      </ULink>
    </template>
  </UCard>
</template>
