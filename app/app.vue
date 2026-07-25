<script setup lang="ts">
import { pt_br as ptBr } from '@nuxt/ui/locale'

const colorMode = useColorMode()

const color = computed(() => colorMode.value === 'dark' ? '#1b1718' : 'white')

useHead({
  meta: [
    { charset: 'utf-8' },
    { name: 'viewport', content: 'width=device-width, initial-scale=1' },
    { key: 'theme-color', name: 'theme-color', content: color }
  ],
  link: [
    { rel: 'icon', href: '/favicon.ico' }
  ],
  htmlAttrs: {
    lang: 'pt-BR'
  },
  titleTemplate: title => title ? `${title} · Plataforma SaaS` : 'Plataforma SaaS'
})

useSeoMeta({
  title: 'Plataforma SaaS',
  description: 'Gerencie suas contas, integrantes, permissões e assinatura em um só lugar.',
  ogTitle: 'Plataforma SaaS',
  ogDescription: 'Gerencie suas contas, integrantes, permissões e assinatura em um só lugar.',
  ogLocale: 'pt_BR'
})
</script>

<template>
  <UApp :locale="ptBr">
    <NuxtLoadingIndicator />

    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
