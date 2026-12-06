<script setup lang="ts">
import { useId } from 'vue'

/**
 * Подсказка при наведении и при фокусе с клавиатуры (`focus-within`).
 *
 * Сам пузырь помечен `aria-hidden="true"`: по решению 0.10 в тултипе показывается
 * только имя, а имя у элемента уже есть в его собственном `aria-label`.
 * Если подсказка когда-нибудь понесёт новую информацию, её нужно будет связать
 * с элементом через `aria-describedby` и убрать `aria-hidden`.
 */
defineProps<{ text: string }>()

const tooltipId = useId()
</script>

<template>
  <span class="group relative inline-flex">
    <slot :tooltip-id="tooltipId" />
    <span
      :id="tooltipId"
      aria-hidden="true"
      class="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-field bg-text px-2 py-1 text-caption text-bg shadow-soft group-hover:block group-focus-within:block"
    >
      {{ text }}
    </span>
  </span>
</template>
