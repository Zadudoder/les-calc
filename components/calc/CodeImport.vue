<script setup lang="ts">
import { MAX_SHARE_CODE_LENGTH } from '~/utils/constants'
import { CODE_INPUT_ID, useShareCode } from '~/composables/useShareCode'

/**
 * Поле «Вставить код» (шаг 7, §3.6.2).
 *
 * По центру под H1, ширина до 560 px. Импорт запускается тремя путями: Enter,
 * кнопка буфера справа и вставка Ctrl+V (событие `paste` перехватывается, чтобы
 * не ждать, пока браузер дорисует вставленный текст).
 *
 * Кнопка в поле компактная (32 px, а не тач-цель 44 px): поле высотой 44 px
 * с радиусом 12 px, и полноразмерная кнопка на hover вылезала за скруглённый
 * угол. Пока поле пустое — это «вставить из буфера», как только появился текст —
 * крестик, который очищает поле.
 *
 * Ошибка показывается дважды — текстом под полем (`role="alert"`, связан с полем
 * через `aria-describedby`) и тостом; поле при ошибке НЕ очищается, чтобы код можно
 * было поправить. При успехе поле пустое, а страница плавно уезжает к новому отряду.
 *
 * Состояние и разбор кода — в `useShareCode`: та же логика нужна кнопке «Вставить код»
 * в пустом состоянии списка отрядов (§3.6.10).
 */
const {
  code,
  error,
  clearError,
  clearCode,
  focusInput,
  importCode,
  pasteFromClipboard,
  importPasted
} = useShareCode()
const { t } = useLocale()

const errorId = useId()

/** Крестик убирает и текст, и старую ошибку; фокус остаётся в поле. */
function onClearCode(): void {
  clearCode()
  focusInput()
}

/** Ctrl+V: текст уже в событии, поэтому разбираем сразу, без второго чтения буфера. */
function onPaste(event: ClipboardEvent): void {
  const pasted = event.clipboardData?.getData('text') ?? ''
  if (pasted === '') return
  event.preventDefault()
  void importPasted(pasted)
}
</script>

<template>
  <div class="mx-auto w-full max-w-[35rem]">
    <label :for="CODE_INPUT_ID" class="sr-only">{{ t('calc.code.placeholder') }}</label>

    <div class="relative">
      <input
        :id="CODE_INPUT_ID"
        v-model="code"
        type="text"
        class="field pr-12 text-center"
        :class="error ? 'border-danger' : ''"
        :placeholder="t('calc.code.placeholder')"
        :maxlength="MAX_SHARE_CODE_LENGTH"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="error ? errorId : undefined"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        enterkeyhint="go"
        @input="clearError"
        @keydown.enter.prevent="importCode"
        @paste="onPaste"
      />

      <!-- Кнопка внутри поля: чтение буфера и импорт тем же действием (§3.6.2);
           с введённым текстом она превращается в «очистить». -->
      <div class="absolute inset-y-0 right-0 flex items-center pr-1.5">
        <button
          v-if="code.trim() !== ''"
          type="button"
          class="inline-flex size-8 shrink-0 items-center justify-center rounded-field text-text-muted transition-colors hover:bg-surface-muted hover:text-danger"
          :aria-label="t('calc.code.clear')"
          :title="t('calc.code.clear')"
          @click="onClearCode"
        >
          <Icon name="lucide:x" class="size-4" aria-hidden="true" />
        </button>
        <button
          v-else
          type="button"
          class="inline-flex size-8 shrink-0 items-center justify-center rounded-field text-text-muted transition-colors hover:bg-surface-muted hover:text-brand-purple"
          :aria-label="t('calc.code.paste')"
          :title="t('calc.code.paste')"
          @click="pasteFromClipboard"
        >
          <Icon name="lucide:clipboard" class="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>

    <p v-if="error" :id="errorId" class="mt-2 break-words text-small text-danger" role="alert">
      {{ error }}
    </p>
  </div>
</template>
