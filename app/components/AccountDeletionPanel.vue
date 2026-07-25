<script setup lang="ts">
/**
 * Owner deletion / recovery panel — hooks into DELETE and POST restore APIs.
 */
const props = defineProps<{
  accountSlug: string
  purgeAt?: string | null
  pendingDeletion?: boolean
}>()

const emit = defineEmits<{
  deleted: []
  restored: []
}>()
</script>

<template>
  <section class="space-y-3" data-testid="account-deletion-panel">
    <div v-if="!props.pendingDeletion">
      <p class="text-sm text-muted">
        Solicite a exclusão desta conta. Os dados poderão ser restaurados por 30 dias.
      </p>
      <UButton
        type="button"
        color="error"
        variant="soft"
        data-testid="account-delete"
        @click="emit('deleted')"
      >
        Excluir conta
      </UButton>
    </div>
    <div v-else class="space-y-3">
      <p class="text-sm" data-testid="deletion-window">
        Conta aguardando exclusão. Restaure até {{ formatLongDate(props.purgeAt) }}.
      </p>
      <UButton
        type="button"
        color="primary"
        data-testid="account-restore"
        @click="emit('restored')"
      >
        Restaurar conta
      </UButton>
    </div>
  </section>
</template>
