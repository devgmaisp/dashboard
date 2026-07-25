<script setup lang="ts">
definePageMeta({ layout: 'auth' })

useSeoMeta({ title: 'Confirme seu e-mail' })

const { user, refresh, resendVerification, logout } = useAuth()
const { landingAccount } = useAccounts()
const route = useRoute()
const toast = useToast()

const resending = ref(false)
const checking = ref(false)

const redirectTo = computed(() => {
  const target = route.query.redirect

  return typeof target === 'string' && target.startsWith('/') ? target : null
})

async function resend() {
  resending.value = true

  try {
    const response = await resendVerification()
    toast.add({ title: 'Enviamos um novo link de verificação.', description: response.message, color: 'success' })
  } catch (error) {
    toast.add({ title: apiError(error).message, color: 'error' })
  } finally {
    resending.value = false
  }
}

async function checkAgain() {
  checking.value = true

  try {
    const session = await refresh()

    if (session.user?.email_verified) {
      const target = redirectTo.value ?? (landingAccount.value ? `/accounts/${landingAccount.value.slug}` : '/accounts')

      return await navigateTo(target)
    }

    toast.add({ title: 'Ainda não recebemos a confirmação do seu e-mail.', color: 'warning' })
  } finally {
    checking.value = false
  }
}

async function signOut() {
  await logout()
  await navigateTo('/auth/login')
}
</script>

<template>
  <UCard data-testid="pending-verification-page">
    <template #header>
      <h1 class="text-lg font-semibold">
        Confirme seu e-mail
      </h1>
    </template>

    <p class="text-sm" data-testid="pending-verification-message">
      Enviamos um link de confirmação para <strong>{{ user?.email }}</strong>.
      Abra o link para liberar o produto. Enquanto isso, sua conta pessoal já está criada.
    </p>

    <div class="mt-4 flex flex-col gap-2">
      <UButton
        :loading="checking"
        block
        data-testid="verification-check"
        @click="checkAgain"
      >
        Já confirmei, continuar
      </UButton>
      <UButton
        color="neutral"
        variant="subtle"
        block
        :loading="resending"
        data-testid="verification-resend"
        @click="resend"
      >
        Reenviar link de confirmação
      </UButton>
    </div>

    <template #footer>
      <UButton
        color="neutral"
        variant="link"
        class="px-0"
        data-testid="verification-logout"
        @click="signOut"
      >
        Sair
      </UButton>
    </template>
  </UCard>
</template>
