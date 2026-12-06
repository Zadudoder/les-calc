<script setup lang="ts">
import { computed } from 'vue'
import LangIcon from '~/assets/svg/lang.svg?component'

/**
 * Переключатель языка. Это ссылка на тот же маршрут в другом языке
 * (`/rules` ⇄ `/en/rules`), а не кнопка с сохранением в cookie:
 * язык — часть адреса (решение 0.12), поэтому ссылку можно скопировать,
 * открыть в новой вкладке и проиндексировать.
 */
const { t, otherLocale, switchLocalePath } = useLocale()

const label = computed(() => t('lang.switch'))
</script>

<template>
  <NuxtLink
    :to="switchLocalePath"
    :hreflang="otherLocale"
    :lang="otherLocale"
    rel="alternate"
    :aria-label="label"
    :title="label"
    class="inline-flex size-11 shrink-0 items-center justify-center rounded-field border border-border bg-surface text-text transition-colors hover:border-brand-purple hover:text-brand-purple"
  >
    <LangIcon class="size-5 inline-block shrink-0" aria-hidden="true" />
  </NuxtLink>
</template>
