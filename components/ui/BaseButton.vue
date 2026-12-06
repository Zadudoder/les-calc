<script setup lang="ts">
import { NuxtLink } from '#components'

/**
 * Текстовая кнопка. По умолчанию — настоящий `<button>`.
 *
 * Если передан `to`, тот же вид отрисовывается как `<NuxtLink>` (то есть `<a>`):
 * переход по адресу — это ссылка, а не кнопка с `@click`. Иначе ломаются клавиатура
 * (Enter работает, пробел нет), средний клик, «открыть в новой вкладке» и статус-бар.
 *
 * `disabled` — настоящий атрибут, поэтому кнопка пропадает из порядка табуляции.
 * `min-h-11` = 44 px: минимальная тач-цель из a11y.md.
 */
withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'danger'
    type?: 'button' | 'submit' | 'reset'
    disabled?: boolean
    /** Адрес перехода. Если задан — рендерим ссылку, а не кнопку. */
    to?: string
  }>(),
  { variant: 'primary', type: 'button', disabled: false },
)

const VARIANTS = {
  primary: 'bg-brand-purple text-on-brand hover:bg-brand-purple-dark',
  secondary: 'border border-border bg-transparent text-text hover:border-brand-purple hover:text-brand-purple',
  danger: 'bg-danger text-on-danger hover:bg-danger/90',
} as const
</script>

<template>
  <component
    :is="to ? NuxtLink : 'button'"
    :to="to"
    :type="to ? undefined : type"
    :disabled="to ? undefined : disabled"
    :class="[
      'inline-flex min-h-11 items-center justify-center gap-2 rounded-field px-5 text-button transition-colors',
      VARIANTS[variant],
      disabled ? 'cursor-not-allowed opacity-40' : '',
    ]"
  >
    <slot />
  </component>
</template>
