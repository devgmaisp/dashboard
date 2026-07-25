<script setup lang="ts">
definePageMeta({ layout: false })

const { landingAccount } = useAccounts()

/** The product has no account-less home: land on the active account. */
await navigateTo(landingAccount.value ? `/accounts/${landingAccount.value.slug}` : '/accounts', { replace: true })
</script>

<template>
  <div />
</template>
