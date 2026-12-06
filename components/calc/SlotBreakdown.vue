<script setup lang="ts">
import { computed } from 'vue'
import { formatQuarters } from '~/utils/format'

/**
 * Строка `LES = L + E` под карточкой участника.
 *
 * Условия сюда не входят: они общие для отряда и не распределяются по L/E (§2.1).
 * Числа показаны цветом (L — золотой, E — фиолетовый) и подписаны буквами,
 * поэтому смысл не держится только на цвете (a11y.md).
 */
const props = defineProps<{ l: number; e: number }>()

const { locale } = useLocale()

const lText = computed(() => formatQuarters(props.l, locale.value))
const eText = computed(() => formatQuarters(props.e, locale.value))
</script>

<template>
  <p class="text-caption tabular-nums text-text-muted">
    LES =
    <span class="font-semibold text-l">{{ lText }}</span>
    +
    <span class="font-semibold text-e">{{ eText }}</span>
  </p>
</template>
