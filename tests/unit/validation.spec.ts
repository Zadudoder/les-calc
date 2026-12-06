/**
 * tests/unit/validation.spec.ts — проверки отряда (кейсы §5.5 №16–17, правила §2.4).
 */

import { describe, expect, it } from 'vitest'
import type { TeamSlot } from '~/types/les'
import {
  characterConflict,
  countCodePoints,
  isConstellationValid,
  normalizeReason,
  validateSquad,
  weaponFitsCharacter
} from '~/utils/validation'
import { CHARACTERS, WEAPONS, charactersIndex, makeSlot, makeSquad, weaponsIndex } from './fixtures'

const issuesOf = (squad: Parameters<typeof validateSquad>[0]) => validateSquad(squad, charactersIndex, weaponsIndex)

describe('дубликаты и группы (§2.4)', () => {
  it('5.5 №16: два одинаковых персонажа — ошибка во втором слоте', () => {
    const squad = makeSquad([{ charId: CHARACTERS.mavuika.id }, { charId: CHARACTERS.mavuika.id }])
    expect(issuesOf(squad)).toEqual([{ code: 'duplicate_character', slot: 1 }])
  })

  it('два Путешественника запрещены общей группой traveler', () => {
    const squad = makeSquad([{ charId: CHARACTERS.travelerMale.id }, { charId: CHARACTERS.travelerFemale.id }])
    expect(issuesOf(squad)).toEqual([{ code: 'duplicate_group', slot: 1 }])
  })

  it('два Манекена запрещены общей группой mannequin', () => {
    const squad = makeSquad([{ charId: CHARACTERS.mannequinMale.id }, { charId: CHARACTERS.mannequinFemale.id }])
    expect(issuesOf(squad)).toEqual([{ code: 'duplicate_group', slot: 1 }])
  })

  it('Путешественник и Манекен вместе разрешены: группы разные', () => {
    const squad = makeSquad([{ charId: CHARACTERS.travelerMale.id }, { charId: CHARACTERS.mannequinMale.id }])
    expect(issuesOf(squad)).toEqual([])
  })

  it('characterConflict игнорирует заменяемый слот и понимает группы', () => {
    const slots = makeSquad([{ charId: CHARACTERS.travelerMale.id }]).slots
    expect(characterConflict(CHARACTERS.travelerFemale.id, slots, charactersIndex)).toBe('duplicate_group')
    expect(characterConflict(CHARACTERS.mavuika.id, slots, charactersIndex)).toBeNull()
    expect(characterConflict(CHARACTERS.travelerMale.id, slots, charactersIndex, 0)).toBeNull()
  })
})

describe('оружие и персонаж (§2.4)', () => {
  it('5.5 №17: оружие не того типа — ошибка слота', () => {
    const squad = makeSquad([{ charId: CHARACTERS.mavuika.id, weaponId: WEAPONS.paidClaymore.id }])
    expect(issuesOf(squad)).toEqual([{ code: 'weapon_mismatch', slot: 0 }])
  })

  it('оружие без персонажа — ошибка, даже если тип подходящий', () => {
    const squad = makeSquad([{ weaponId: WEAPONS.sigSword.id }])
    expect(issuesOf(squad)).toEqual([{ code: 'weapon_without_character', slot: 0 }])
  })

  it('weaponFitsCharacter сравнивает типы', () => {
    expect(weaponFitsCharacter(WEAPONS.sigSword, CHARACTERS.mavuika)).toBe(true)
    expect(weaponFitsCharacter(WEAPONS.freeBow, CHARACTERS.mavuika)).toBe(false)
  })
})

describe('диапазоны полей', () => {
  it('Элой не может иметь созвездия (maxConstellation = 0)', () => {
    const squad = makeSquad([{ charId: CHARACTERS.aloy.id, constellation: 1 }])
    expect(issuesOf(squad)).toEqual([{ code: 'constellation_out_of_range', slot: 0 }])
  })

  it('созвездие 7 и дробное созвездие — вне диапазона', () => {
    expect(isConstellationValid(7, 6)).toBe(false)
    expect(isConstellationValid(1.5, 6)).toBe(false)
    expect(isConstellationValid(6, 6)).toBe(true)
    expect(isConstellationValid(6, 0)).toBe(false)
  })

  it('уровень вне 90/95/100 — ошибка', () => {
    const slot = makeSlot({ charId: CHARACTERS.mavuika.id, level: 93 as TeamSlot['level'] })
    expect(issuesOf(makeSquad([slot]))).toEqual([{ code: 'level_invalid', slot: 0 }])
  })

  it('пробуждение вне 1..5 — ошибка', () => {
    const slot = makeSlot({
      charId: CHARACTERS.mavuika.id,
      weaponId: WEAPONS.sigSword.id,
      refinement: 0 as TeamSlot['refinement']
    })
    expect(issuesOf(makeSquad([slot]))).toEqual([{ code: 'refinement_invalid', slot: 0 }])
  })

  it('неизвестные ID персонажа и оружия различаются', () => {
    expect(issuesOf(makeSquad([{ charId: 9999 }]))).toEqual([{ code: 'unknown_character', slot: 0 }])
    expect(issuesOf(makeSquad([{ charId: CHARACTERS.mavuika.id, weaponId: 9999 }]))).toEqual([
      { code: 'unknown_weapon', slot: 0 }
    ])
  })
})

describe('условия «Учесть» (§5.3)', () => {
  it('больше 10 строк — ошибка', () => {
    const adjustments = Array.from({ length: 11 }, () => ({ quarters: -1, reason: 'ок' }))
    expect(issuesOf(makeSquad([], adjustments))).toEqual([{ code: 'too_many_adjustments', slot: null }])
  })

  it('ноль и значения вне −28..−1 — ошибка', () => {
    expect(issuesOf(makeSquad([], [{ quarters: 0, reason: '' }]))).toEqual([
      { code: 'adjustment_out_of_range', slot: null }
    ])
    expect(issuesOf(makeSquad([], [{ quarters: -29, reason: '' }]))).toEqual([
      { code: 'adjustment_out_of_range', slot: null }
    ])
  })

  it('причина длиннее 32 code points — ошибка', () => {
    expect(issuesOf(makeSquad([], [{ quarters: -1, reason: 'я'.repeat(32) }]))).toEqual([])
    expect(issuesOf(makeSquad([], [{ quarters: -1, reason: 'я'.repeat(33) }]))).toEqual([
      { code: 'reason_too_long', slot: null }
    ])
  })

  it('длина считается по code points, а не по UTF-16', () => {
    expect(countCodePoints('👍'.repeat(32))).toBe(32)
    expect(issuesOf(makeSquad([], [{ quarters: -1, reason: '👍'.repeat(32) }]))).toEqual([])
  })
})

describe('корректные отряды', () => {
  it('пустой отряд корректен', () => {
    expect(issuesOf(makeSquad())).toEqual([])
  })

  it('полный отряд с оружием и условиями корректен', () => {
    const squad = makeSquad(
      [
        { charId: CHARACTERS.mavuika.id, constellation: 1, level: 100, weaponId: WEAPONS.sigSword.id, refinement: 5 },
        { charId: CHARACTERS.diluc.id, constellation: 6, weaponId: WEAPONS.freeClaymore.id },
        { charId: CHARACTERS.chongyun.id, constellation: 6, weaponId: WEAPONS.paidClaymore.id, refinement: 5 },
        { charId: CHARACTERS.fischl.id, weaponId: WEAPONS.freeBow.id }
      ],
      [{ quarters: -28, reason: 'селектор' }]
    )
    expect(issuesOf(squad)).toEqual([])
  })

  it('normalizeReason обрезает пробелы по краям', () => {
    expect(normalizeReason('  селектор \n')).toBe('селектор')
  })
})
