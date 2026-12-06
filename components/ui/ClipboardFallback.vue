<script setup lang="ts">
import { ref } from 'vue'

/**
 * Запасной диалог буфера обмена (шаг 7, §3.6.8).
 *
 * Когда браузер не дал записать код в буфер (нет Clipboard API, отказ в разрешении,
 * страница без user gesture), код нельзя терять: он показывается в readonly-поле,
 * выделяется целиком по фокусу — остаётся нажать Ctrl+C. Диалог один на приложение
 * (`useClipboard`), поэтому живёт в `layouts/default.vue`, как и `ConfirmDialog`.
 *
 * Фокус при открытии — на поле (`data-autofocus` в `BaseModal`), а не на кнопке:
 * пользователю нужно не закрыть диалог, а скопировать текст.
 */
const { fallbackCode, closeFallback } = useClipboard()
const { t } = useLocale()

const fieldRef = ref<HTMLTextAreaElement | null>(null)

/** Выделить весь код: и по фокусу, и по кнопке «Выделить всё». */
function selectCode(): void {
  const field = fieldRef.value
  if (field === null) return
  // Кнопка могла забрать фокус — возвращаем его в поле, чтобы сразу работал Ctrl+C.
  field.focus()
  field.select()
}
</script>

<template>
  <BaseModal :open="fallbackCode !== null" :title="t('calc.code.copyFailedTitle')" @close="closeFallback">
    <p class="text-small text-text-muted">{{ t('calc.code.copyFailedText') }}</p>

    <label class="mt-4 block">
      <span class="text-caption font-medium text-text-muted">{{ t('calc.code.fallbackLabel') }}</span>
      <textarea
        ref="fieldRef"
        :value="fallbackCode ?? ''"
        readonly
        rows="3"
        spellcheck="false"
        data-autofocus
        class="field mt-1 resize-none break-all font-mono text-caption"
        @focus="selectCode"
      />
    </label>

    <template #footer>
      <div class="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <BaseButton variant="secondary" @click="closeFallback">{{ t('common.close') }}</BaseButton>
        <BaseButton @click="selectCode">{{ t('calc.code.selectAll') }}</BaseButton>
      </div>
    </template>
  </BaseModal>
</template>
