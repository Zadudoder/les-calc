/**
 * tests/unit/codeMessages.spec.ts — тексты ошибок кода (§6.4) и полнота словарей (шаг 7).
 *
 * Шаг 4 проверял, КАКОЙ код ошибки вернёт декодер; здесь проверяется, что каждый
 * машинный код получает ровно тот текст, который записан в таблице §6.4, и что
 * тексты есть в обоих языках. Проверка идёт через `translate()` — тот же путь,
 * которым пользуется интерфейс, а не через прямое чтение словаря.
 */

import { describe, expect, it } from 'vitest'
import { translate } from '~/composables/useLocale'
import { en } from '~/locales/en'
import { ru } from '~/locales/ru'
import { CODE_ERROR_KEYS } from '~/utils/labels'
import { CodeError, decodeSquad, type ShareCodeErrorCode } from '~/utils/shareCode'
import {
  CHARACTERS,
  WEAPONS,
  charactersIndex,
  packPayload,
  validPayload,
  weaponsIndex
} from './fixtures'

const CONTEXT = { characters: charactersIndex, weapons: weaponsIndex }

/**
 * Таблица §6.4 из `reference/share-code.md` — дословно.
 * Если канон меняется, меняется и эта таблица: тест держит их вместе.
 */
const EXPECTED_TEXTS: Record<ShareCodeErrorCode, { ru: string; en: string }> = {
  empty: { ru: 'Вставьте код', en: 'Paste a code' },
  too_long: { ru: 'Код слишком длинный', en: 'The code is too long' },
  invalid_alphabet: { ru: 'Код содержит недопустимые символы', en: 'The code contains invalid characters' },
  decode_failed: { ru: 'Код повреждён', en: 'The code is damaged' },
  version: { ru: 'Код из более новой версии', en: 'Code from a newer version' },
  unknown_character: { ru: 'Неизвестный персонаж', en: 'Unknown character' },
  unknown_weapon: { ru: 'Неизвестное оружие', en: 'Unknown weapon' },
  weapon_without_character: { ru: 'Оружие выбрано без персонажа', en: 'Weapon selected without a character' },
  duplicate_character: { ru: 'В отряде не может быть двух одинаковых персонажей', en: 'Duplicate character in the team' },
  duplicate_group: {
    ru: 'В отряде не может быть двух Путешественников или двух Манекенов',
    en: 'Only one Traveler or one Mannequin per team'
  },
  weapon_mismatch: { ru: 'Оружие не подходит персонажу', en: 'Weapon type mismatch' },
  too_many_adjustments: { ru: 'Слишком много условий', en: 'Too many adjustments' }
}

/** Payload v1 с одним испорченным слотом. */
function payloadWithSlot(slot: readonly number[], index = 0): ReturnType<typeof validPayload> {
  const payload = validPayload()
  payload.p[index] = [...slot]
  return payload
}

/**
 * Для каждого кода ошибки — минимальный код, который её вызывает.
 * Собираются в обход `encodeSquad`: так проверяются именно чужие/битые коды.
 */
const BROKEN_CODES: Record<ShareCodeErrorCode, () => string> = {
  empty: () => '   ',
  too_long: () => 'a'.repeat(4097),
  invalid_alphabet: () => 'abcd$',
  decode_failed: () => packPayload({ v: 1, p: [[0, 0, 90, 0, 1, 0]], a: [] }),
  version: () => packPayload({ ...validPayload(), v: 2 }),
  unknown_character: () => packPayload(payloadWithSlot([999, 0, 90, 0, 1, 0])),
  unknown_weapon: () => packPayload(payloadWithSlot([CHARACTERS.mavuika.id, 0, 90, 999, 1, 0])),
  weapon_without_character: () => packPayload(payloadWithSlot([0, 0, 90, WEAPONS.sigSword.id, 1, 0])),
  weapon_mismatch: () =>
    packPayload(payloadWithSlot([CHARACTERS.mavuika.id, 0, 90, WEAPONS.freeClaymore.id, 1, 0])),
  duplicate_character: () => {
    const payload = validPayload()
    payload.p[0] = [CHARACTERS.mavuika.id, 0, 90, 0, 1, 0]
    payload.p[1] = [CHARACTERS.mavuika.id, 0, 90, 0, 1, 0]
    return packPayload(payload)
  },
  duplicate_group: () => {
    const payload = validPayload()
    payload.p[0] = [CHARACTERS.travelerMale.id, 0, 90, 0, 1, 0]
    payload.p[1] = [CHARACTERS.travelerFemale.id, 0, 90, 0, 1, 0]
    return packPayload(payload)
  },
  too_many_adjustments: () => packPayload({ ...validPayload(), a: Array.from({ length: 11 }, () => [-1, 'x']) })
}

const ALL_CODES = Object.keys(BROKEN_CODES) as ShareCodeErrorCode[]

describe('тексты ошибок кодека (§6.4)', () => {
  it('у каждого машинного кода есть ключ, и он есть в обоих словарях', () => {
    for (const code of ALL_CODES) {
      const key = CODE_ERROR_KEYS[code]
      expect(key, code).toBeTruthy()
      expect(ru[key], `ru: ${key}`).toBeTruthy()
      expect(en[key], `en: ${key}`).toBeTruthy()
    }
  })

  it.each(ALL_CODES)('код «%s» показывает текст из канона на RU и EN', (code) => {
    expect(translate('ru', CODE_ERROR_KEYS[code])).toBe(EXPECTED_TEXTS[code].ru)
    expect(translate('en', CODE_ERROR_KEYS[code])).toBe(EXPECTED_TEXTS[code].en)
  })

  it.each(ALL_CODES)('битый код «%s» действительно даёт эту ошибку', (code) => {
    expect(() => decodeSquad(BROKEN_CODES[code](), CONTEXT)).toThrow(CodeError)

    try {
      decodeSquad(BROKEN_CODES[code](), CONTEXT)
    } catch (error) {
      expect(error).toBeInstanceOf(CodeError)
      expect((error as CodeError).code).toBe(code)
      return
    }

    throw new Error(`ожидали CodeError «${code}», но код разобрался без ошибки`)
  })
})

describe('словари RU/EN', () => {
  it('наборы ключей совпадают', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(ru).sort())
  })

  it('ни один текст не пустой', () => {
    for (const [key, value] of Object.entries(ru)) {
      expect(value.trim(), `ru: ${key}`).not.toBe('')
    }
    for (const [key, value] of Object.entries(en)) {
      expect(value.trim(), `en: ${key}`).not.toBe('')
    }
  })
})
