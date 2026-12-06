/**
 * tests/unit/format.spec.ts — форматирование чисел и дат (§5.4, кейс §5.5 №14).
 */

import { describe, expect, it } from 'vitest'
import { formatDate, formatNumber, formatQuarters } from '~/utils/format'

const DATE_OPTIONS: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit', year: 'numeric' }

describe('formatQuarters', () => {
  it('5.5 №14: RU — запятая, EN — точка, максимум 2 знака', () => {
    expect(formatQuarters(1, 'ru')).toBe('0,25')
    expect(formatQuarters(1, 'en')).toBe('0.25')
    expect(formatQuarters(2, 'ru')).toBe('0,5')
    expect(formatQuarters(2, 'en')).toBe('0.5')
    expect(formatQuarters(3, 'ru')).toBe('0,75')
    expect(formatQuarters(3, 'en')).toBe('0.75')
  })

  it('без хвостовых нулей: 4 четверти — это «1», а не «1,0»', () => {
    expect(formatQuarters(4, 'ru')).toBe('1')
    expect(formatQuarters(4, 'en')).toBe('1')
    expect(formatQuarters(0, 'ru')).toBe('0')
    expect(formatQuarters(28, 'ru')).toBe('7')
    expect(formatQuarters(7, 'en')).toBe('1.75')
  })

  it('минус типографский (U+2212), как в правилах и подсказках', () => {
    expect(formatQuarters(-4, 'ru')).toBe('−1')
    expect(formatQuarters(-1, 'en')).toBe('−0.25')
    expect(formatQuarters(-28, 'ru')).toBe('−7')
  })
})

describe('formatNumber', () => {
  it('уважает язык и настройки Intl', () => {
    expect(formatNumber(2.25, 'ru')).toBe('2,25')
    expect(formatNumber(2.25, 'en')).toBe('2.25')
    expect(formatNumber(1.5, 'ru', { maximumFractionDigits: 0 })).toBe('2')
  })
})

describe('formatDate', () => {
  it('дата без времени читается как UTC и не смещается часовым поясом', () => {
    expect(formatDate('2026-12-06', 'ru', DATE_OPTIONS)).toBe('06.12.2026')
    expect(formatDate('2026-12-06', 'en', DATE_OPTIONS)).toBe('12/06/2026')
  })

  it('объект Date форматируется как есть', () => {
    expect(formatDate(new Date(2026, 11, 6), 'ru', DATE_OPTIONS)).toBe('06.12.2026')
  })

  it('по умолчанию показывает день, месяц и год', () => {
    const formatted = formatDate('2026-12-06', 'ru')
    expect(formatted).toContain('2026')
    expect(formatted).toContain('6')
  })

  it('некорректная дата даёт пустую строку, а не исключение', () => {
    expect(formatDate('не дата', 'ru')).toBe('')
  })
})
