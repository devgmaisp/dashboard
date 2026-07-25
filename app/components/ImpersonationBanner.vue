<script setup lang="ts">
/**
 * Banner shown while a platform operator is impersonating a customer.
 * Driven by `/api/v1/auth/me` → `impersonation` session payload.
 */
const props = defineProps<{
  active?: boolean
  expiresAt?: string | null
  operatorId?: number | null
}>()

const emit = defineEmits<{
  end: []
}>()
</script>

<template>
  <div
    v-if="props.active"
    data-testid="impersonation-banner"
    class="impersonation-banner"
    role="status"
  >
    <p>
      You are viewing the product as another user
      <template v-if="props.expiresAt">
        (expires {{ props.expiresAt }})
      </template>
    </p>
    <button
      type="button"
      data-testid="impersonation-end"
      @click="emit('end')"
    >
      End impersonation
    </button>
  </div>
</template>
