/**
 * tests/unit/shareCode.spec.ts — кодек отряда (§6.4, §6.5, §6.8; кейс §5.5 №18).
 *
 * Битые payload'ы собираются в обход `encodeSquad` (см. `packPayload` в fixtures):
 * так проверяются ровно те ошибки, которые может прислать чужой/старый код.
 */

import { describe, expect, it } from 'vitest'
import type { SquadContent } from '~/types/les'
import { CodeError, decodeSquad, encodeSquad, type ShareCodeErrorCode } from '~/utils/shareCode'
import { CHARACTERS, WEAPONS, adjustment, charactersIndex, makeSquad, packJson, packPayload, validPayload, weaponsIndex } from './fixtures'

const context = { characters: charactersIndex, weapons: weaponsIndex }

/** Ожидает именно `CodeError` с нужным машинным кодом (а не любое исключение). */
function expectCodeError(run: () => unknown, code: ShareCodeErrorCode): void {
  try {
    run()
  } catch (error) {
    expect(error).toBeInstanceOf(CodeError)
    expect((error as CodeError).code).toBe(code)
    return
  }
  throw new Error(`ожидали CodeError «${code}», но исключения не было`)
}

/** Слот в формате payload v1. */
function slotPayload(
  charId: number,
  constellation = 0,
  level = 90,
  weaponId = 0,
  refinement = 1,
  selectorFlag = 0
): number[] {
  return [charId, constellation, level, weaponId, refinement, selectorFlag]
}

/** Отряд из реальных фикстур: 4 персонажа с оружием и условиями. */
function fullSquad(): SquadContent {
  return makeSquad(
    [
      { charId: CHARACTERS.mavuika.id, constellation: 1, level: 100, weaponId: WEAPONS.sigSword.id, refinement: 5 },
      { charId: CHARACTERS.diluc.id, constellation: 6, level: 95, weaponId: WEAPONS.freeClaymore.id, refinement: 1 },
      { charId: CHARACTERS.chongyun.id, constellation: 6, weaponId: WEAPONS.paidClaymore.id, refinement: 4 },
      { charId: CHARACTERS.fischl.id, weaponId: WEAPONS.freeBow.id, refinement: 3 }
    ],
    [adjustment(-4, 'С6 Чунь Юнь не влияет'), adjustment(-2, '«селектор»'), adjustment(-1, '')]
  )
}

describe('round-trip (§6.8, кейс §5.5 №18)', () => {
  it('кириллица, кавычки, эмодзи и переносы строк переживают кодек', () => {
    const squad = makeSquad(
      [
        { charId: CHARACTERS.mavuika.id, constellation: 3, weaponId: WEAPONS.sigSword.id, refinement: 2 },
        { charId: CHARACTERS.aloy.id, level: 100, weaponId: WEAPONS.freeBow.id }
      ],
      [
        adjustment(-4, 'С6 Чунь Юнь не влияет'),
        adjustment(-2, '«ёлочки» и "кавычки" 👍'),
        adjustment(-3, 'первая строка\nвторая строка'),
        adjustment(-1, '')
      ]
    )

    expect(decodeSquad(encodeSquad(squad), context)).toEqual(squad)
  })

  it('полный отряд из 4 слотов совпадает после кодирования и декодирования', () => {
    const squad = fullSquad()
    expect(decodeSquad(encodeSquad(squad), context)).toEqual(squad)
  })

  it('пустые слоты и пустой блок условий тоже переживают round-trip', () => {
    const squad = makeSquad()
    expect(decodeSquad(encodeSquad(squad), context)).toEqual(squad)
  })

  it('причина обрезается по краям: код хранит нормализованный текст', () => {
    const code = encodeSquad(makeSquad([], [adjustment(-1, '  селектор  ')]))
    expect(decodeSquad(code, context).adjustments).toEqual([adjustment(-1, 'селектор')])
  })

  it('10 условий по 32 code points — валидный код', () => {
    const reason = 'я'.repeat(32)
    const adjustments = Array.from({ length: 10 }, () => adjustment(-1, reason))
    const squad = makeSquad([], adjustments)
    expect(decodeSquad(encodeSquad(squad), context)).toEqual(squad)
  })

  it('32 эмодзи в причине = 32 code points, код читается', () => {
    const reason = '👍'.repeat(32)
    const squad = makeSquad([], [adjustment(-2, reason)])
    expect(decodeSquad(encodeSquad(squad), context)).toEqual(squad)
  })
})

describe('формат кода (§6.1, §6.3)', () => {
  it('код URL-safe: только A-Z a-z 0-9 - _, без + / =', () => {
    const code = encodeSquad(fullSquad())
    expect(code).toMatch(/^[A-Za-z0-9_-]+$/)
    expect(code).not.toContain('+')
    expect(code).not.toContain('/')
    expect(code).not.toContain('=')
  })

  it('пробелы и переносы по краям и внутри не ломают декодирование', () => {
    const code = encodeSquad(fullSquad())
    const spaced = `  ${code.slice(0, 12)}\n${code.slice(12)}  `
    expect(decodeSquad(spaced, context)).toEqual(fullSquad())
  })
})

describe('ошибки строки (§6.4)', () => {
  it('пустая строка и одни пробелы — empty', () => {
    expectCodeError(() => decodeSquad('', context), 'empty')
    expectCodeError(() => decodeSquad('  \n\t ', context), 'empty')
  })

  it('длиннее 4096 символов — too_long (ещё до проверки алфавита)', () => {
    expectCodeError(() => decodeSquad('A'.repeat(4097), context), 'too_long')
  })

  it('недопустимые символы — invalid_alphabet', () => {
    expectCodeError(() => decodeSquad('abc,def!', context), 'invalid_alphabet')
    expectCodeError(() => decodeSquad('abc+def', context), 'invalid_alphabet')
  })

  it('мусор вместо сжатого JSON — decode_failed', () => {
    expectCodeError(() => decodeSquad('AAAA', context), 'decode_failed')
    expectCodeError(() => decodeSquad(packJson('это не JSON'), context), 'decode_failed')
    expectCodeError(() => decodeSquad(packJson('null'), context), 'decode_failed')
    expectCodeError(() => decodeSquad(packJson('[]'), context), 'decode_failed')
  })
})

describe('ошибки версии и структуры (§6.4)', () => {
  it('v > 1 — отдельная ошибка «код из более новой версии»', () => {
    expectCodeError(() => decodeSquad(packPayload({ ...validPayload(), v: 2 }), context), 'version')
  })

  it('неизвестная версия v = 0 или строка — decode_failed', () => {
    expectCodeError(() => decodeSquad(packPayload({ ...validPayload(), v: 0 }), context), 'decode_failed')
    expectCodeError(() => decodeSquad(packPayload({ ...validPayload(), v: '1' }), context), 'decode_failed')
  })

  it('слотов не 4 — decode_failed', () => {
    const payload = validPayload()
    payload.p = payload.p.slice(0, 3)
    expectCodeError(() => decodeSquad(packPayload(payload), context), 'decode_failed')
  })

  it('слот не из 6 чисел — decode_failed', () => {
    const payload = validPayload()
    payload.p[0] = [1, 0, 90, 0, 1, 0, 0]
    expectCodeError(() => decodeSquad(packPayload(payload), context), 'decode_failed')
  })

  it('selectorFlag ≠ 0 — decode_failed (в v1 всегда 0)', () => {
    const payload = validPayload()
    payload.p[0] = slotPayload(CHARACTERS.mavuika.id, 0, 90, 0, 1, 1)
    expectCodeError(() => decodeSquad(packPayload(payload), context), 'decode_failed')
  })

  it('созвездие 7, уровень 91 и пробуждение 0 — decode_failed', () => {
    const constellation = validPayload()
    constellation.p[0] = slotPayload(CHARACTERS.mavuika.id, 7, 90)
    expectCodeError(() => decodeSquad(packPayload(constellation), context), 'decode_failed')

    const level = validPayload()
    level.p[0] = slotPayload(CHARACTERS.mavuika.id, 0, 91)
    expectCodeError(() => decodeSquad(packPayload(level), context), 'decode_failed')

    const refinement = validPayload()
    refinement.p[0] = slotPayload(CHARACTERS.mavuika.id, 0, 90, WEAPONS.sigSword.id, 0)
    expectCodeError(() => decodeSquad(packPayload(refinement), context), 'decode_failed')
  })
})

describe('ошибки данных (§6.4)', () => {
  it('неизвестный персонаж и неизвестное оружие — разные ошибки', () => {
    const character = validPayload()
    character.p[0] = slotPayload(9999)
    expectCodeError(() => decodeSquad(packPayload(character), context), 'unknown_character')

    const weapon = validPayload()
    weapon.p[0] = slotPayload(CHARACTERS.mavuika.id, 0, 90, 9999)
    expectCodeError(() => decodeSquad(packPayload(weapon), context), 'unknown_weapon')
  })

  it('оружие без персонажа — weapon_without_character', () => {
    const payload = validPayload()
    payload.p[0] = slotPayload(0, 0, 90, WEAPONS.sigSword.id)
    expectCodeError(() => decodeSquad(packPayload(payload), context), 'weapon_without_character')
  })

  it('оружие не того типа — weapon_mismatch', () => {
    const payload = validPayload()
    payload.p[0] = slotPayload(CHARACTERS.mavuika.id, 0, 90, WEAPONS.paidClaymore.id)
    expectCodeError(() => decodeSquad(packPayload(payload), context), 'weapon_mismatch')
  })

  it('дубликат персонажа — duplicate_character', () => {
    const payload = validPayload()
    payload.p[0] = slotPayload(CHARACTERS.mavuika.id)
    payload.p[1] = slotPayload(CHARACTERS.mavuika.id)
    expectCodeError(() => decodeSquad(packPayload(payload), context), 'duplicate_character')
  })

  it('вторая карточка той же группы — duplicate_group', () => {
    const payload = validPayload()
    payload.p[0] = slotPayload(CHARACTERS.travelerMale.id)
    payload.p[1] = slotPayload(CHARACTERS.travelerFemale.id)
    expectCodeError(() => decodeSquad(packPayload(payload), context), 'duplicate_group')
  })

  it('11 условий — too_many_adjustments', () => {
    const payload = validPayload()
    payload.a = Array.from({ length: 11 }, () => [-1, 'ок'])
    expectCodeError(() => decodeSquad(packPayload(payload), context), 'too_many_adjustments')
  })

  it('условие 0 или вне −28..−1 и причина > 32 code points — decode_failed', () => {
    const zero = validPayload()
    zero.a = [[0, 'ок']]
    expectCodeError(() => decodeSquad(packPayload(zero), context), 'decode_failed')

    const tooSmall = validPayload()
    tooSmall.a = [[-29, 'ок']]
    expectCodeError(() => decodeSquad(packPayload(tooSmall), context), 'decode_failed')

    const longReason = validPayload()
    longReason.a = [[-1, 'я'.repeat(33)]]
    expectCodeError(() => decodeSquad(packPayload(longReason), context), 'decode_failed')
  })

  it('условие не из пары [quarters, reason] — decode_failed', () => {
    expectCodeError(
      () => decodeSquad(packPayload({ ...validPayload(), a: [[-1, 'ок', 'лишнее']] }), context),
      'decode_failed'
    )
  })
})

describe('длина кода (§6.5, §6.8)', () => {
  it('код укладывается в разумные пределы и растёт вместе с условиями', () => {
    const slots = fullSquad().slots
    const empty = encodeSquad(makeSquad())
    const team = encodeSquad(makeSquad(slots))
    const tenConditions = encodeSquad(
      makeSquad(
        slots,
        Array.from({ length: 10 }, () => adjustment(-1, 'я'.repeat(32)))
      )
    )

    expect(empty.length).toBeGreaterThan(0)
    expect(empty.length).toBeLessThan(100)
    expect(team.length).toBeLessThan(150)
    expect(tenConditions.length).toBeLessThan(600)
    expect(tenConditions.length).toBeGreaterThan(team.length)
  })
})
