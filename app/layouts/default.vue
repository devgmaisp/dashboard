<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const { currentSlug } = useAccounts()
const { roleAllows, isOwner } = useEntitlements()

const open = ref(false)

const links = computed<NavigationMenuItem[]>(() => {
  const slug = currentSlug.value

  if (!slug) {
    return [{ label: 'Suas contas', icon: 'i-lucide-layout-grid', to: '/accounts' }]
  }

  const base = `/accounts/${slug}`

  const items: NavigationMenuItem[] = [
    { label: 'Visão geral', icon: 'i-lucide-house', to: base, exact: true },
    { label: 'Área de trabalho', icon: 'i-lucide-layout-dashboard', to: `${base}/produto` }
  ]

  if (roleAllows('member:view')) {
    items.push({ label: 'Integrantes', icon: 'i-lucide-users', to: `${base}/integrantes` })
  }

  if (roleAllows('roles:manage')) {
    items.push({ label: 'Funções', icon: 'i-lucide-shield', to: `${base}/funcoes` })
  }

  items.push({ label: 'Faturamento', icon: 'i-lucide-credit-card', to: `${base}/faturamento` })
  items.push({ label: 'Configurações', icon: 'i-lucide-settings', to: `${base}/configuracoes` })

  return items
})

const secondaryLinks = computed<NavigationMenuItem[]>(() => [
  { label: 'Suas contas', icon: 'i-lucide-layout-grid', to: '/accounts' },
  ...(isOwner.value && currentSlug.value
    ? [{ label: 'Planos', icon: 'i-lucide-sparkles', to: `/accounts/${currentSlug.value}/faturamento/planos` }]
    : [])
])
</script>

<template>
  <UDashboardGroup unit="rem">
    <UDashboardSidebar
      id="default"
      v-model:open="open"
      collapsible
      resizable
      class="bg-elevated/25"
      :ui="{ footer: 'lg:border-t lg:border-default' }"
    >
      <template #header="{ collapsed }">
        <AccountSwitcher :collapsed="collapsed" />
      </template>

      <template #default="{ collapsed }">
        <UNavigationMenu
          :collapsed="collapsed"
          :items="links"
          orientation="vertical"
          tooltip
          popover
          data-testid="main-navigation"
        />

        <UNavigationMenu
          :collapsed="collapsed"
          :items="secondaryLinks"
          orientation="vertical"
          tooltip
          class="mt-auto"
        />
      </template>

      <template #footer="{ collapsed }">
        <UserMenu :collapsed="collapsed" />
      </template>
    </UDashboardSidebar>

    <slot />
  </UDashboardGroup>
</template>
