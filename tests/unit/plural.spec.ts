/**
 * tests/unit/plural.spec.ts — русские и английские формы счётчиков (§7.7).
 */

import { describe, expect, it } from 'vitest'
import { SQUAD_FORMS_EN, SQUAD_FORMS_RU, formatSquadCount, plural, pluralEn, pluralRu } from '~/utils/plural'

describe('pluralRu', () => {
  const cases: [number, string][] = [
    [0, 'отрядов'],
    [1, 'отряд'],
    [2, 'отряда'],
    [3, 'отряда'],
    [4, 'отряда'],
    [5, 'отрядов'],
    [10, 'отрядов'],
    [11, 'отрядов'],
    [12, 'отрядов'],
    [14, 'отрядов'],
    [21, 'отряд'],
    [22, 'отряда'],
    [24, 'отряда'],
    [25, 'отрядов'],
    [101, 'отряд'],
    [111, 'отрядов'],
    [112, 'отрядов']
  ]

  for (const [count, expected] of cases) {
    it(`${count} → ${expected}`, () => {
      expect(pluralRu(count, SQUAD_FORMS_RU)).toBe(expected)
    })
  }
})

describe('pluralEn', () => {
  it('1 team / 0, 2, 5 teams', () => {
    expect(pluralEn(0, SQUAD_FORMS_EN)).toBe('teams')
    expect(pluralEn(1, SQUAD_FORMS_EN)).toBe('team')
    expect(pluralEn(2, SQUAD_FORMS_EN)).toBe('teams')
    expect(pluralEn(5, SQUAD_FORMS_EN)).toBe('teams')
  })
})

describe('plural и formatSquadCount', () => {
  it('выбирают форму по языку', () => {
    expect(plural(3, 'ru', SQUAD_FORMS_RU, SQUAD_FORMS_EN)).toBe('отряда')
    expect(plural(3, 'en', SQUAD_FORMS_RU, SQUAD_FORMS_EN)).toBe('teams')
  })

  it('собирают строку с числом', () => {
    expect(formatSquadCount(1, 'ru')).toBe('1 отряд')
    expect(formatSquadCount(3, 'ru')).toBe('3 отряда')
    expect(formatSquadCount(5, 'ru')).toBe('5 отрядов')
    expect(formatSquadCount(1, 'en')).toBe('1 team')
    expect(formatSquadCount(10, 'en')).toBe('10 teams')
  })
})
