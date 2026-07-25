<script setup lang="ts">
defineProps<{
  collapsed?: boolean
}>()

const { user, logout } = useAuth()
const colorMode = useColorMode()
const toast = useToast()

const open = ref(false)
const signingOut = ref(false)

async function signOut() {
  signingOut.value = true

  try {
    await logout()
    toast.add({ title: 'Você saiu da sua conta.', color: 'neutral' })
    await navigateTo('/auth/login')
  } finally {
    signingOut.value = false
    open.value = false
  }
}
</script>

<template>
  <UPopover v-model:open="open" :content="{ align: 'start' }">
    <UButton
      color="neutral"
      variant="ghost"
      block
      trailing-icon="i-lucide-chevrons-up-down"
      icon="i-lucide-circle-user"
      :square="collapsed"
      :label="collapsed ? undefined : user?.name"
      :aria-label="`Menu da pessoa usuária ${user?.name ?? ''}`"
      data-testid="user-menu"
    />

    <template #content>
      <div class="w-64 p-1" role="menu">
        <div class="px-2 py-2">
          <p class="text-sm font-medium" data-testid="user-menu-name">
            {{ user?.name }}
          </p>
          <p class="text-xs text-muted" data-testid="user-menu-email">
            {{ user?.email }}
          </p>
        </div>

        <USeparator class="my-1" />

        <button
          type="button"
          role="menuitem"
          class="flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-elevated"
          data-testid="toggle-color-mode"
          @click="colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'"
        >
          <UIcon :name="colorMode.value === 'dark' ? 'i-lucide-sun' : 'i-lucide-moon'" />
          {{ colorMode.value === 'dark' ? 'Tema claro' : 'Tema escuro' }}
        </button>

        <button
          type="button"
          role="menuitem"
          class="flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-elevated"
          :disabled="signingOut"
          data-testid="logout-button"
          @click="signOut"
        >
          <UIcon name="i-lucide-log-out" />
          Sair
        </button>
      </div>
    </template>
  </UPopover>
</template>
