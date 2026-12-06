<script setup lang="ts">
/**
 * Один пример из правил: подпись, формула и пояснение.
 *
 * Семантика — <figure>/<figcaption>: браузер и скринридер понимают, что формула
 * относится к подписи, а не висит сама по себе. `tabular-nums` включает
 * моноширинные цифры, чтобы «2 + 3 = 5» и «0,25» не «плясали» по ширине.
 */
defineProps<{
  title: string
  formula: string
  note?: string
}>()
</script>

<template>
  <figure class="rounded-inner border border-border bg-surface-muted px-4 py-3">
    <figcaption class="section-label">{{ title }}</figcaption>
    <p class="mt-1 text-h3 tabular-nums">{{ formula }}</p>
    <p v-if="note" class="mt-2 text-small text-text-muted">{{ note }}</p>
  </figure>
</template>
