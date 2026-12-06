import { computed } from 'vue'
import type { MessageKey } from '~/locales/ru'
import { useLocale, withLocalePrefix } from './useLocale'

interface PageSeoOptions {
  /** Маршрут без языкового префикса: '/', '/rules', '/calc'. */
  path: string
  /** Ключ словаря с полным `<title>` страницы. */
  title: MessageKey
  /** Ключ словаря с описанием (оно же идёт в OG и Twitter). */
  description: MessageKey
}

/**
 * SEO одной страницы: title/description, canonical, hreflang и OG.
 *
 * Один вызов вместо повторения восьми тегов в каждой из шести страниц —
 * иначе легко забыть `hreflang` именно на EN-версии и получить в индексе дубль.
 *
 * Адреса собираются от `runtimeConfig.public.siteUrl`, а не от `window.location`:
 * на сервере `window` нет, а при пререндере нужен абсолютный адрес продакшена,
 * а не localhost.
 */
export function usePageSeo({ path, title, description }: PageSeoOptions) {
  const { t, locale, localePath } = useLocale()

  const siteUrl = String(useRuntimeConfig().public.siteUrl).replace(/\/$/, '')
  const ogImage = `${siteUrl}/og/og.png`

  const canonical = computed(() => `${siteUrl}${localePath(path)}`)
  const ruUrl = computed(() => `${siteUrl}${withLocalePrefix(path, 'ru')}`)
  const enUrl = computed(() => `${siteUrl}${withLocalePrefix(path, 'en')}`)

  useSeoMeta({
    title: () => t(title),
    description: () => t(description),

    ogType: 'website',
    ogSiteName: 'LES',
    ogTitle: () => t(title),
    ogDescription: () => t(description),
    ogUrl: () => canonical.value,
    ogImage,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogImageAlt: () => t('seo.ogAlt'),
    ogLocale: () => (locale.value === 'ru' ? 'ru_RU' : 'en_US'),

    twitterCard: 'summary_large_image',
    twitterTitle: () => t(title),
    twitterDescription: () => t(description),
    twitterImage: ogImage,
  })

  // canonical — свой у каждой языковой версии; x-default указывает на русскую.
  useHead(() => ({
    link: [
      { rel: 'canonical', href: canonical.value },
      { rel: 'alternate', hreflang: 'ru', href: ruUrl.value },
      { rel: 'alternate', hreflang: 'en', href: enUrl.value },
      { rel: 'alternate', hreflang: 'x-default', href: ruUrl.value },
    ],
  }))
}
