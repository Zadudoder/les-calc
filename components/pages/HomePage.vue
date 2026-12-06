<script setup lang="ts">
/**
 * Общий контент лендинга для RU и EN: тексты берутся из словаря по текущему языку.
 * Обёртки-страницы (`pages/index.vue`, `pages/en/index.vue`) — тонкие: только SEO.
 */
const { t, locale, localePath } = useLocale()

const siteUrl = String(useRuntimeConfig().public.siteUrl).replace(/\/$/, '')

/**
 * JSON-LD `WebApplication` — разметка для поисковиков: что это за сайт и что он бесплатный.
 * Условие `offers.price: '0'` обязательно, иначе Google считает приложение платным.
 * `<` экранируем, чтобы строка не могла закрыть тег скрипта — это классическая XSS-щель.
 */
useHead(() => ({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'LES',
        url: `${siteUrl}${localePath('/')}`,
        applicationCategory: 'GameApplication',
        operatingSystem: 'Any',
        inLanguage: locale.value,
        description: t('page.home.lead'),
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'RUB' },
      }).replace(/[<]/g, '\\u003c'),
    },
  ],
}))
</script>

<template>
  <div class="bg-gradient-to-b from-brand-purple-soft via-brand-purple-soft/40 to-bg">
    <HeroSection />
  </div>
</template>
