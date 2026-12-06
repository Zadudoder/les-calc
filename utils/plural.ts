/**
 * utils/plural.ts — плюрализация счётчиков (шаг 4).
 *
 * Канон: assets/dev-steps/step-01-skeleton.md §7.7 («1 отряд / 2 отряда / 5 отрядов»),
 * `locales/ru.ts` (заголовок файла).
 *
 * Русские формы зависят от последних двух цифр, английские — только от «равно 1».
 * Функции ничего не форматируют: слово выбирается, число подставляет вызывающий.
 */

import type { Locale } from './format'

/** Три русские формы: 1 отряд / 2 отряда / 5 отрядов. */
export interface PluralForms {
  one: string
  few: string
  many: string
}

/** Две английские формы: 1 team / 2 teams. */
export interface PluralFormsEn {
  one: string
  other: string
}

/** Слова для счётчика отрядов. */
export const SQUAD_FORMS_RU: PluralForms = { one: 'отряд', few: 'отряда', many: 'отрядов' }
export const SQUAD_FORMS_EN: PluralFormsEn = { one: 'team', other: 'teams' }

/** Русская форма для `count`: 1, 21, 101 → `one`; 2–4, 22–24 → `few`; остальное → `many`. */
export function pluralRu(count: number, forms: PluralForms): string {
  const n = Math.abs(Math.trunc(count))
  const mod10 = n % 10
  const mod100 = n % 100

  if (mod10 === 1 && mod100 !== 11) return forms.one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms.few
  return forms.many
}

/** Английская форма: `1` → `one`, всё остальное (включая 0) → `other`. */
export function pluralEn(count: number, forms: PluralFormsEn): string {
  return Math.abs(Math.trunc(count)) === 1 ? forms.one : forms.other
}

/** Форма на нужном языке сайта. */
export function plural(count: number, locale: Locale, ru: PluralForms, en: PluralFormsEn): string {
  return locale === 'ru' ? pluralRu(count, ru) : pluralEn(count, en)
}

/** «1 отряд», «3 отряда», «5 отрядов» / «1 team», «3 teams». */
export function formatSquadCount(count: number, locale: Locale): string {
  return `${count} ${plural(count, locale, SQUAD_FORMS_RU, SQUAD_FORMS_EN)}`
}
