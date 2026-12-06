<script setup lang="ts">
/**
 * Диалог подтверждения (шаг 6). Логика очереди — в `composables/useConfirm.ts`,
 * сам диалог один и живёт в `layouts/default.vue`.
 *
 * «Отмена» стоит первой в DOM и слева на десктопе, но на узком экране
 * порядок переворачивается (flex-col-reverse), чтобы основное действие
 * оставалось снизу — там, где до него дотягивается большой палец.
 */
withDefaults(
  defineProps<{
    open: boolean
    title: string
    message: string
    confirmLabel: string
    cancelLabel?: string
    tone?: 'primary' | 'danger'
  }>(),
  { tone: 'primary' },
)

const emit = defineEmits<{ confirm: []; cancel: [] }>()

const { t } = useLocale()
</script>

<template>
  <BaseModal :open="open" :title="title" @close="emit('cancel')">
    <p class="text-body text-text-muted">{{ message }}</p>

    <div class="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
      <!-- `data-autofocus`: BaseModal ставит фокус сюда, а не на «×» и не на опасную
           кнопку — Enter по умолчанию не должен ничего удалять (§3.6.9). -->
      <BaseButton variant="secondary" data-autofocus @click="emit('cancel')">
        {{ cancelLabel ?? t('common.cancel') }}
      </BaseButton>
      <BaseButton :variant="tone === 'danger' ? 'danger' : 'primary'" @click="emit('confirm')">
        {{ confirmLabel }}
      </BaseButton>
    </div>
  </BaseModal>
</template>
