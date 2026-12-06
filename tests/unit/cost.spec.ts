/**
 * tests/unit/cost.spec.ts — обязательные кейсы §5.5 из step-04-calc-engine.md.
 *
 * Номера в названиях тестов совпадают с таблицей тест-кейсов шага 4,
 * чтобы расхождение с каноном было видно сразу.
 */

import { describe, expect, it } from 'vitest'
import { characterQuarters, levelQuarters, slotQuarters, squadTotals, weaponQuarters } from '~/utils/cost'
import { formatQuarters } from '~/utils/format'
import { CHARACTERS, WEAPONS, adjustment, charactersIndex, makeSlot, makeSquad, weaponsIndex } from './fixtures'

const CONSTELLATIONS = [0, 1, 2, 3, 4, 5, 6] as const
const REFINEMENTS = [1, 2, 3, 4, 5] as const
const LEVELS = [90, 95, 100] as const

const points = (quarters: readonly number[]): string[] => quarters.map((q) => formatQuarters(q, 'ru'))

describe('начисления за персонажа (§5.2)', () => {
  it('5.5 №1: ивентовая 5★ C0..C6 = 1..7 очков', () => {
    const quarters = CONSTELLATIONS.map((c) => characterQuarters(CHARACTERS.mavuika, c, 90))
    expect(quarters).toEqual([4, 8, 12, 16, 20, 24, 28])
    expect(points(quarters)).toEqual(['1', '2', '3', '4', '5', '6', '7'])
  })

  it('5.5 №2: стандартная 5★ C0..C6 = 0, 0, 0,5, 0,5, 1, 1, 2', () => {
    const quarters = CONSTELLATIONS.map((c) => characterQuarters(CHARACTERS.diluc, c, 90))
    expect(quarters).toEqual([0, 0, 2, 2, 4, 4, 8])
    expect(points(quarters)).toEqual(['0', '0', '0,5', '0,5', '1', '1', '2'])
  })

  it('5.5 №5: обычная 4★ C0..C6 = 0, 0, 0, 0,25, 0,5, 0,75, 1', () => {
    const quarters = CONSTELLATIONS.map((c) => characterQuarters(CHARACTERS.chongyun, c, 90))
    expect(quarters).toEqual([0, 0, 0, 1, 2, 3, 4])
    expect(points(quarters)).toEqual(['0', '0', '0', '0,25', '0,5', '0,75', '1'])
  })

  it('5.5 №7: бесплатная 4★ и Путешественник стоят 0', () => {
    expect(characterQuarters(CHARACTERS.fischl, 6, 90)).toBe(0)
    expect(characterQuarters(CHARACTERS.travelerMale, 0, 90)).toBe(0)
  })

  it('5.5 №7a: бесплатная 5★ C0 90/95/100 = 0 / +0,5 / +1 в L', () => {
    for (const level of LEVELS) {
      const slot = makeSlot({ charId: CHARACTERS.aloy.id, level })
      const quarters = slotQuarters(slot, charactersIndex, weaponsIndex)
      expect(quarters.E).toBe(0)
      expect(quarters.L).toBe(levelQuarters(level))
    }

    expect(levelQuarters(90)).toBe(0)
    expect(levelQuarters(95)).toBe(2)
    expect(levelQuarters(100)).toBe(4)
  })

  it('5.5 №8: уровень 90/95/100 = 0 / +0,5 / +1, у 4★ надбавка идёт в E', () => {
    for (const level of LEVELS) {
      const slot = makeSlot({ charId: CHARACTERS.chongyun.id, level })
      const quarters = slotQuarters(slot, charactersIndex, weaponsIndex)
      expect(quarters.E).toBe(levelQuarters(level))
      expect(quarters.L).toBe(0)
    }
  })

  it('5.5 №9: Мавуика C1, 100 ур. → L = 3', () => {
    const squad = makeSquad([{ charId: CHARACTERS.mavuika.id, constellation: 1, level: 100 }])
    const totals = squadTotals(squad, charactersIndex, weaponsIndex)
    expect(totals.L).toBe(12)
    expect(totals.E).toBe(0)
    expect(formatQuarters(totals.L, 'ru')).toBe('3')
  })

  it('5.5 №11: стандартная 5★ C2, 95 ур. → L = 1', () => {
    const squad = makeSquad([{ charId: CHARACTERS.diluc.id, constellation: 2, level: 95 }])
    const totals = squadTotals(squad, charactersIndex, weaponsIndex)
    expect(totals.L).toBe(4)
    expect(formatQuarters(totals.L, 'ru')).toBe('1')
  })

  it('копии больше maxConstellation не считаются (Элой C3 → 0)', () => {
    expect(characterQuarters(CHARACTERS.aloy, 3, 90)).toBe(0)
  })
})

describe('начисления за оружие (§5.2)', () => {
  it('5.5 №3: ивентовое 5★ оружие R1..R5 = 1..5', () => {
    const quarters = REFINEMENTS.map((r) => weaponQuarters(WEAPONS.sigSword, r))
    expect(quarters).toEqual([4, 8, 12, 16, 20])
    expect(points(quarters)).toEqual(['1', '2', '3', '4', '5'])
  })

  it('5.5 №4: стандартное 5★ оружие R1..R5 = 0,5..2,5', () => {
    const quarters = REFINEMENTS.map((r) => weaponQuarters(WEAPONS.skywardBlade, r))
    expect(quarters).toEqual([2, 4, 6, 8, 10])
    expect(points(quarters)).toEqual(['0,5', '1', '1,5', '2', '2,5'])
  })

  it('5.5 №6: платное 4★ оружие R1..R5 = 0, 0,25, 0,5, 0,75, 1', () => {
    const quarters = REFINEMENTS.map((r) => weaponQuarters(WEAPONS.paidSword, r))
    expect(quarters).toEqual([0, 1, 2, 3, 4])
    expect(points(quarters)).toEqual(['0', '0,25', '0,5', '0,75', '1'])
  })

  it('бесплатное 4★ и 3★ оружие стоят 0 на любом пробуждении', () => {
    for (const r of REFINEMENTS) {
      expect(weaponQuarters(WEAPONS.freeSword, r)).toBe(0)
      expect(weaponQuarters(WEAPONS.threeStarSword, r)).toBe(0)
    }
  })
})

describe('отряд целиком (§5.3)', () => {
  it('5.5 №10: Мавуика C0 + R1 сигна + 3×C6 4★ → 2 + 3 = 5', () => {
    const squad = makeSquad([
      { charId: CHARACTERS.mavuika.id, constellation: 0, weaponId: WEAPONS.sigSword.id, refinement: 1 },
      { charId: CHARACTERS.chongyun.id, constellation: 6, weaponId: WEAPONS.freeClaymore.id, refinement: 1 },
      { charId: CHARACTERS.xingqiu.id, constellation: 6, weaponId: WEAPONS.freeSword.id, refinement: 1 },
      { charId: CHARACTERS.beidou.id, constellation: 6, weaponId: WEAPONS.freeClaymore.id, refinement: 1 }
    ])
    const totals = squadTotals(squad, charactersIndex, weaponsIndex)

    expect(totals).toEqual({ L: 8, E: 12, conditions: 0, rawTotal: 20, total: 20 })
    expect(formatQuarters(totals.total, 'ru')).toBe('5')

    const first = slotQuarters(squad.slots[0], charactersIndex, weaponsIndex)
    expect(first).toEqual({ L: 8, E: 0 })
  })

  it('5.5 №12: C6 4★ + условие −1 → E = 1, итог 0', () => {
    const squad = makeSquad([{ charId: CHARACTERS.chongyun.id, constellation: 6 }], [adjustment(-4, 'не влияет')])
    const totals = squadTotals(squad, charactersIndex, weaponsIndex)

    expect(totals.L).toBe(0)
    expect(totals.E).toBe(4)
    expect(totals.conditions).toBe(-4)
    expect(totals.rawTotal).toBe(0)
    expect(totals.total).toBe(0)
  })

  it('5.5 №13: условие −7 на пустом отряде → итог 0, сырое значение −28', () => {
    const squad = makeSquad([], [adjustment(-28, 'селектор')])
    const totals = squadTotals(squad, charactersIndex, weaponsIndex)

    expect(totals.rawTotal).toBe(-28)
    expect(totals.total).toBe(0)
    expect(formatQuarters(totals.rawTotal, 'ru')).toBe('−7')
  })

  it('5.5 №15: пустые слоты дают 0', () => {
    const totals = squadTotals(makeSquad(), charactersIndex, weaponsIndex)
    expect(totals).toEqual({ L: 0, E: 0, conditions: 0, rawTotal: 0, total: 0 })
  })

  it('условия меняют итог, но не L и не E', () => {
    const slots = [
      { charId: CHARACTERS.mavuika.id, constellation: 2 },
      { charId: CHARACTERS.chongyun.id, constellation: 6 }
    ]
    const withoutConditions = squadTotals(makeSquad(slots), charactersIndex, weaponsIndex)
    const withConditions = squadTotals(makeSquad(slots, [adjustment(-28, 'селектор')]), charactersIndex, weaponsIndex)

    expect(withConditions.L).toBe(withoutConditions.L)
    expect(withConditions.E).toBe(withoutConditions.E)
    expect(withConditions.total).toBe(0)
  })

  it('неизвестный ID в слоте не ломает расчёт — вклад 0', () => {
    const squad = makeSquad([{ charId: 9999, weaponId: 9999 }])
    expect(squadTotals(squad, charactersIndex, weaponsIndex).total).toBe(0)
  })

  it('3★ оружие в слоте не добавляет стоимости', () => {
    const squad = makeSquad([{ charId: CHARACTERS.mavuika.id, weaponId: WEAPONS.threeStarSword.id }])
    expect(squadTotals(squad, charactersIndex, weaponsIndex).L).toBe(4)
  })
})
