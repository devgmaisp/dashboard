<script setup lang="ts">
defineProps<{
  collapsed?: boolean
}>()

const { accounts, currentAccount, currentSlug } = useAccounts()
const route = useRoute()

const open = ref(false)

/**
 * Keep the customer on the same screen when they change accounts, so switching
 * never silently changes what they were doing.
 */
function targetFor(slug: string): string {
  if (!currentSlug.value) {
    return `/accounts/${slug}`
  }

  return route.path.replace(`/accounts/${currentSlug.value}`, `/accounts/${slug}`)
}

const sortedAccounts = computed(() => [...accounts.value].sort((a, b) => {
  if (a.is_personal !== b.is_personal) {
    return a.is_personal ? -1 : 1
  }

  return a.name.localeCompare(b.name, 'pt-BR')
}))
</script>

<template>
  <UPopover v-model:open="open" :content="{ align: 'start' }">
    <UButton
      color="neutral"
      variant="ghost"
      block
      trailing-icon="i-lucide-chevrons-up-down"
      class="data-[state=open]:bg-elevated"
      :square="collapsed"
      :aria-label="`Conta ativa: ${currentAccount?.name ?? 'nenhuma'}. Trocar de conta`"
      data-testid="account-switcher"
    >
      <template v-if="!collapsed">
        <span class="flex flex-col items-start text-left leading-tight">
          <span class="font-medium truncate" data-testid="account-switcher-name">
            {{ currentAccount?.name ?? 'Selecione uma conta' }}
          </span>
          <span v-if="currentAccount" class="text-xs text-muted" data-testid="account-switcher-meta">
            {{ accountTypeLabel(currentAccount.is_personal) }} · {{ roleLabel(currentAccount.role, currentAccount.role_label) }}
          </span>
        </span>
      </template>
      <template v-else>
        <UIcon name="i-lucide-building-2" />
      </template>
    </UButton>

    <template #content>
      <div class="w-72 p-1" role="menu" data-testid="account-switcher-menu">
        <p class="px-2 py-1.5 text-xs font-medium text-muted uppercase">
          Suas contas
        </p>

        <ULink
          v-for="account in sortedAccounts"
          :key="account.slug"
          role="menuitem"
          :to="targetFor(account.slug)"
          class="flex items-start gap-2 rounded-md px-2 py-2 text-sm hover:bg-elevated"
          :class="account.slug === currentSlug && 'bg-elevated'"
          :aria-current="account.slug === currentSlug ? 'true' : undefined"
          :data-testid="`account-option-${account.slug}`"
          @click="open = false"
        >
          <UIcon
            :name="account.is_personal ? 'i-lucide-user' : 'i-lucide-building-2'"
            class="mt-0.5 shrink-0"
          />
          <span class="flex flex-col">
            <span class="font-medium">{{ account.name }}</span>
            <span class="text-xs text-muted">
              {{ accountTypeLabel(account.is_personal) }} · {{ roleLabel(account.role, account.role_label) }} · {{ planLabel(account.plan_code) }}
            </span>
          </span>
        </ULink>

        <USeparator class="my-1" />

        <ULink
          role="menuitem"
          to="/accounts/nova"
          class="flex items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-elevated"
          data-testid="account-switcher-create"
          @click="open = false"
        >
          <UIcon name="i-lucide-circle-plus" />
          Criar conta de organização
        </ULink>
      </div>
    </template>
  </UPopover>
</template>
