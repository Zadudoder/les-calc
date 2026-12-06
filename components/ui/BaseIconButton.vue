<script setup lang="ts">
/**
 * Кнопка-иконка. У неё нет видимого текста, поэтому обязательны `aria-label`
 * (имя для скринридера) и `title` (подсказка мышью) — требование a11y.md.
 * `label` — это имя; `title` по умолчанию совпадает с ним.
 */
withDefaults(
  defineProps<{
    label: string
    title?: string
    variant?: 'ghost' | 'outline'
    type?: 'button' | 'submit'
    disabled?: boolean
  }>(),
  { variant: 'ghost', type: 'button', disabled: false },
)

// Классы — готовые строки, а не склейка из частей: Tailwind сканирует исходники
// статически и не увидит имена, собранные через интерполяцию.
const VARIANTS = {
  ghost: 'text-text hover:bg-surface-muted hover:text-brand-purple',
  outline: 'border border-border bg-surface text-text hover:border-brand-purple hover:text-brand-purple',
} as const
</script>

<template>
  <button
    :type="type"
    :aria-label="label"
    :title="title ?? label"
    :disabled="disabled"
    :class="[
      'inline-flex size-11 shrink-0 items-center justify-center rounded-field transition-colors',
      VARIANTS[variant],
      disabled ? 'cursor-not-allowed opacity-40' : '',
    ]"
  >
    <slot />
  </button>
</template>
