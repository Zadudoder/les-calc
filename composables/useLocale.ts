import { computed } from 'vue'
import { en } from '~/locales/en'
import { ru } from '~/locales/ru'
import type { MessageKey, TranslationParams } from '~/locales/ru'
import type { Locale } from '~/utils/format'

/**
 * Язык — это часть адреса, а не настройка пользователя (решение 0.12):
 * RU живёт на `/`, `/rules`, `/calc`, EN — на `/en`, `/en/rules`, `/en/calc`.
 * Поэтому нет ни cookie, ни `localStorage`, ни `@nuxtjs/i18n`: язык всегда
 * выводится из `route.path`, одинаково на сервере и в браузере.
 *
 * Тип `Locale` объявлен в `utils/format.ts` (там же форматирование) — здесь только
 * импорт, иначе Nuxt авто-импортировал бы два одинаковых типа и ругался на дубль.
 */

export const DEFAULT_LOCALE: Locale = 'ru'

/** Все языки сайта. */
export const LOCALES: readonly Locale[] = ['ru', 'en']

const DICTIONARIES: Record<Locale, Record<MessageKey, string>> = { ru, en }

/** Теги для `Intl`: от них зависят пробелы в числах и порядок частей даты. */
const INTL_LOCALES: Record<Locale, string> = { ru: 'ru-RU', en: 'en-US' }

/** `/en` или `/en/...` → `en`, всё остальное → `ru`. */
export function resolveLocale(path: string): Locale {
  return path === '/en' || path.startsWith('/en/') ? 'en' : DEFAULT_LOCALE
}

/** Убирает языковой префикс: `/en/rules` → `/rules`, `/en` → `/`. */
export function stripLocalePrefix(path: string): string {
  if (path === '/en') return '/'
  if (path.startsWith('/en/')) return path.slice('/en'.length)
  return path
}

/** Добавляет языковой префикс: (`/rules`, `en`) → `/en/rules`. */
export function withLocalePrefix(path: string, locale: Locale): string {
  const bare = stripLocalePrefix(path)
  if (locale === DEFAULT_LOCALE) return bare
  return bare === '/' ? '/en' : `/en${bare}`
}

/** Подставляет `params` в `{n}`-плейсхолдеры. Неизвестный ключ возвращает сам ключ. */
export function translate(locale: Locale, key: MessageKey, params?: TranslationParams): string {
  const template = DICTIONARIES[locale][key] ?? DICTIONARIES[DEFAULT_LOCALE][key] ?? key
  if (!params) return template
  return template.replace(/\{(\w+)\}/g, (match: string, name: string) =>
    name in params ? String(params[name]) : match,
  )
}

/**
 * Всё, что нужно компоненту от языка: текущий язык, `t()`, ссылки с учётом языка
 * и форматирование чисел/дат. Вызывается в `<script setup>`, возвращает обычные
 * функции и `computed`-ы — поэтому тексты сами перерисовываются при смене языка.
 */
export function useLocale() {
  const route = useRoute()

  const locale = computed<Locale>(() => resolveLocale(route.path))
  const otherLocale = computed<Locale>(() => (locale.value === 'ru' ? 'en' : 'ru'))
  /** Адрес той же страницы на другом языке — для LangToggle и hreflang. */
  const switchLocalePath = computed<string>(() => withLocalePrefix(route.path, otherLocale.value))

  function t(key: MessageKey, params?: TranslationParams): string {
    return translate(locale.value, key, params)
  }

  /** Адрес страницы на текущем языке: `localePath('/rules')` → `/en/rules`. */
  function localePath(path: string): string {
    return withLocalePrefix(path, locale.value)
  }

  function formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
    return new Intl.NumberFormat(INTL_LOCALES[locale.value], {
      maximumFractionDigits: 2,
      ...options,
    }).format(value)
  }

  function formatDate(value: Date | number | string, options?: Intl.DateTimeFormatOptions): string {
    return new Intl.DateTimeFormat(INTL_LOCALES[locale.value], options).format(new Date(value))
  }

  return { locale, otherLocale, switchLocalePath, t, localePath, formatNumber, formatDate }
}
