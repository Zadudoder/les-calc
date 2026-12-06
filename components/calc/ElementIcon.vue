<script setup lang="ts">
import type { ElementType } from '~/types/les'

/**
 * Иконка стихии. Рисунки лежат в `public/icons/elements/` (PNG с прозрачным фоном),
 * поэтому сеть для них не нужна, а цвет уже зашит в сам файл — токены `el-*`
 * для этой иконки больше не применяются.
 *
 * Иконка декоративная: подпись стихии есть в фильтре рядом, а у карточки персонажа
 * имя и без неё. Поэтому `aria-hidden`.
 */
defineProps<{ element: ElementType }>()
</script>

<template>
  <img
    :src="`/icons/elements/${element}.png`"
    alt=""
    width="16"
    height="16"
    class="size-4 object-contain"
    aria-hidden="true"
  />
</template>
