<script setup lang="ts">
import { computed } from 'vue'
import type { NuxtError } from '#app'

/**
 * Страница ошибки. Nuxt рендерит её вместо app.vue, поэтому layout здесь не подключается —
 * это самостоятельная страница: логотип, заголовок, объяснение и два пути назад.
 *
 * Кнопки — настоящие `<button>` с `clearError({ redirect })`, а не ссылки: на странице
 * ошибки переход должен ещё и сбросить состояние ошибки, иначе Nuxt продолжит её показывать.
 */
const props = defineProps<{ error: NuxtError }>()

const { t, locale, localePath } = useLocale()

const isNotFound = computed(() => props.error?.statusCode === 404)
const title = computed(() => (isNotFound.value ? t('common.notFound.title') : t('common.error.title')))
const text = computed(() => (isNotFound.value ? t('common.notFound.text') : t('common.error.text')))

useHead(() => ({
  htmlAttrs: { lang: locale.value },
  // Заголовки страниц задаются полностью в каждой странице, поэтому здесь тоже полный.
  title: `${title.value} — LES`,
  // Страницу ошибки не индексируем: в выдаче она только мешает.
  meta: [{ name: 'robots', content: 'noindex' }],
}))

function go(path: string) {
  clearError({ redirect: localePath(path) })
}
</script>

<template>
  <div class="flex min-h-dvh flex-col items-center justify-center bg-bg px-4 py-16 text-center text-text">
    <AppLogo class="mb-8 h-12 w-auto" aria-hidden="true" />

    <h1 class="text-h1-mobile md:text-h1">{{ title }}</h1>
    <p class="mt-3 max-w-md text-body text-text-muted">{{ text }}</p>

    <div class="mt-8 flex flex-col gap-3 sm:flex-row">
      <BaseButton @click="go('/')">{{ t('common.toHome') }}</BaseButton>
      <BaseButton variant="secondary" @click="go('/calc')">{{ t('common.toCalc') }}</BaseButton>
    </div>
  </div>
</template>
