/**
 * tests/unit/realData.spec.ts — движок на реальном снимке данных (`data/*.json`).
 *
 * Зачем отдельно от фикстур: синтетика проверяет формулу, а этот файл — что собранные
 * в шаге 3 данные совместимы с движком (все costType покрыты таблицами, коды реальных
 * отрядов читаются) и даёт честный замер длины кода на реальных ID.
 */

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import type { Character, CharacterCostType, SquadContent, TeamSlot, Weapon } from '~/types/les'
import { characterQuarters, weaponQuarters } from '~/utils/cost'
import { decodeSquad, encodeSquad } from '~/utils/shareCode'
import { validateSquad } from '~/utils/validation'
import { adjustment, makeSquad } from './fixtures'

function loadData<T>(file: string): T {
  return JSON.parse(readFileSync(new URL(`../../data/${file}`, import.meta.url), 'utf8')) as T
}

const characters = loadData<Character[]>('characters.json')
const weapons = loadData<Weapon[]>('weapons.json')
const charactersIndex = new Map(characters.map((character) => [character.id, character]))
const weaponsIndex = new Map(weapons.map((weapon) => [weapon.id, weapon]))
const context = { characters: charactersIndex, weapons: weaponsIndex }

function characterOf(costType: CharacterCostType): Character {
  const found = characters.find((character) => character.costType === costType)
  if (!found) throw new Error(`в данных нет персонажа с costType «${costType}»`)
  return found
}

/** Оружие того же типа и редкости; для 5★ предпочитаем ивентовое, для 4★ — бесплатное. */
function weaponFor(character: Character): Weapon {
  const rarity = character.rarity
  const candidates = weapons.filter((weapon) => weapon.type === character.weaponType && weapon.rarity === rarity)
  const preferred = candidates.find((weapon) => weapon.costType === (rarity === 5 ? 'event_5' : 'free_any'))
  const found = preferred ?? candidates[0]
  if (!found) throw new Error(`в данных нет оружия ${character.weaponType} редкости ${rarity}`)
  return found
}

describe('снимок данных и таблицы начислений', () => {
  it('id уникальны в обеих коллекциях (ID не переиспользуются)', () => {
    expect(charactersIndex.size).toBe(characters.length)
    expect(weaponsIndex.size).toBe(weapons.length)
  })

  it('каждый персонаж считается на C0..C6 и на всех уровнях', () => {
    for (const character of characters) {
      for (let constellation = 0; constellation <= 6; constellation += 1) {
        for (const level of [90, 95, 100] as const) {
          const quarters = characterQuarters(character, constellation, level)
          expect(Number.isInteger(quarters)).toBe(true)
          expect(quarters).toBeGreaterThanOrEqual(0)
        }
      }
    }
  })

  it('C0 на 90 ур. совпадает с таблицей §2.2 по costType', () => {
    const expected: Record<CharacterCostType, number> = {
      event_5: 4,
      standard_5: 0,
      epic_4: 0,
      free_4: 0,
      free_5: 0,
      traveler: 0
    }
    for (const character of characters) {
      expect(characterQuarters(character, 0, 90)).toBe(expected[character.costType])
    }
  })

  it('каждое оружие считается на R1..R5, R1 совпадает с таблицей §2.2', () => {
    const expected: Record<Weapon['costType'], number> = {
      event_5: 4,
      standard_5: 2,
      paid_4: 0,
      free_any: 0
    }
    for (const weapon of weapons) {
      expect(weaponQuarters(weapon, 1)).toBe(expected[weapon.costType])
      for (const refinement of [1, 2, 3, 4, 5] as const) {
        expect(Number.isInteger(weaponQuarters(weapon, refinement))).toBe(true)
      }
    }
  })
})

describe('реальный отряд и код', () => {
  /** Отряд из четырёх персонажей разных классов костов — «дорогой» по правилам LES. */
  function realSquad(adjustments: SquadContent['adjustments'] = []): SquadContent {
    const slots: Partial<TeamSlot>[] = (['event_5', 'standard_5', 'epic_4', 'free_4'] as const).map((costType) => {
      const character = characterOf(costType)
      return {
        charId: character.id,
        constellation: character.maxConstellation,
        level: 100 as const,
        weaponId: weaponFor(character).id,
        refinement: 5 as const
      }
    })
    return makeSquad(slots, adjustments)
  }

  it('отряд из реальных данных проходит валидацию', () => {
    expect(validateSquad(realSquad(), context.characters, context.weapons)).toEqual([])
  })

  it('код реального отряда читается обратно без потерь', () => {
    const squad = realSquad([adjustment(-4, 'С6 Чунь Юнь не влияет'), adjustment(-1, '')])
    expect(decodeSquad(encodeSquad(squad), context)).toEqual(squad)
  })

  it('замеры длины кода (§6.5): пустые слоты, отряд, +1 условие, +10 условий', () => {
    const reason32 = 'С6 Чунь Юнь не влияет на отряд'.padEnd(32, '.')
    const empty = encodeSquad(makeSquad())
    const team = encodeSquad(realSquad())
    const oneCondition = encodeSquad(realSquad([adjustment(-4, reason32)]))
    const tenConditions = encodeSquad(
      realSquad(Array.from({ length: 10 }, () => adjustment(-1, reason32)))
    )

    const measurements = {
      '4 пустых слота': empty.length,
      '4 персонажа + 4 оружия': team.length,
      '+ 1 условие (32 символа)': oneCondition.length,
      '+ 10 условий': tenConditions.length
    }
    // Печатается один раз, чтобы цифры можно было сверить с таблицей в step-04.
    console.info('[share-code length]', JSON.stringify(measurements))

    for (const length of Object.values(measurements)) {
      expect(length).toBeGreaterThan(0)
      expect(length).toBeLessThanOrEqual(4096)
    }
    expect(tenConditions.length).toBeGreaterThan(oneCondition.length)
  })
})
