/**
 * utils/format.ts — форматирование чисел и дат (шаг 4).
 *
 * Канон: assets/dev-steps/reference/calculation.md (§5.4).
 * Одна точка правды для `Intl`: её же использует `composables/useLocale.ts`,
 * поэтому язык и формат чисел не расходятся между страницами.
 */

import { QUARTERS_PER_POINT } from './constants'

/** Язык сайта. Живёт в адресе (решение 0.12), не в cookie. */
export type Locale = 'ru' | 'en'

/** Теги для `Intl`: от них зависят разделители, порядок частей даты и названия месяцев. */
export const INTL_LOCALES: Record<Locale, string> = { ru: 'ru-RU', en: 'en-US' }

/** Формат даты по умолчанию: «6 дек. 2026 г.» / «Dec 6, 2026». */
const DEFAULT_DATE_OPTIONS: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }

/** Строка вида `2026-12-06` — дата без времени (дата релиза в данных). */
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/

/** Число с максимум двумя знаками после запятой: RU — `2,25`, EN — `2.25`. */
export function formatNumber(value: number, locale: Locale, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(INTL_LOCALES[locale], options).format(value)
}

/**
 * Четверти → человеческое число: `1` → `0,25` / `0.25`, `4` → `1`, `-4` → `−1`.
 *
 * Минус — типографский (U+2212), а не дефис: так же написаны правила и подсказки
 * в `locales/rules.*.ts`. Максимум 2 знака, без хвостовых нулей.
 */
export function formatQuarters(quarters: number, locale: Locale): string {
  const formatted = formatNumber(quarters / QUARTERS_PER_POINT, locale, {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0
  })
  return formatted.startsWith('-') ? `−${formatted.slice(1)}` : formatted
}

/**
 * Дата для интерфейса (фильтр «Дата выхода», атрибуция в правилах).
 *
 * Дата без времени (`2026-12-06`) всегда читается как UTC: сервер и браузер
 * в разных часовых поясах не должны показать разные дни. Остальные значения —
 * как есть. Некорректная дата даёт пустую строку, а не исключение.
 */
export function formatDate(
  value: Date | number | string,
  locale: Locale,
  options: Intl.DateTimeFormatOptions = DEFAULT_DATE_OPTIONS
): string {
  const dateOnly = typeof value === 'string' && DATE_ONLY.test(value)
  const date = dateOnly ? new Date(`${value}T00:00:00Z`) : new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(INTL_LOCALES[locale], dateOnly ? { ...options, timeZone: 'UTC' } : options).format(date)
}
