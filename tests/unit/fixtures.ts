/**
 * tests/unit/fixtures.ts — тестовые персонажи, оружие и отряды.
 *
 * Данные синтетические, но повторяют форму `data/characters.json` и `data/weapons.json`.
 * Все нужные для расчёта классы костов есть хотя бы по одному: ивентовая/стандартная 5★,
 * обычная/бесплатная 4★, бесплатная 5★ (Элой), ГГ, Манекены, ивентовое/стандартное 5★
 * оружие, платное и бесплатное 4★, 3★.
 */

import LZString from 'lz-string'
import type { Adjustment, Character, CharacterCostType, SquadContent, TeamSlot, Weapon, WeaponCostType, WeaponType } from '~/types/les'
import type { CharacterIndex, WeaponIndex } from '~/utils/cost'

interface CharacterInit {
  id: number
  ru: string
  en: string
  rarity: 4 | 5
  weaponType: WeaponType
  costType: CharacterCostType
  maxConstellation?: 0 | 6
  group?: Character['group']
}

function makeCharacter(init: CharacterInit): Character {
  const grouped = init.group !== undefined && init.group !== null
  return {
    id: init.id,
    gameId: `test-character-${init.id}`,
    name: { ru: init.ru, en: init.en },
    rarity: init.rarity,
    // Элемент на расчёт не влияет; у ГГ/Манекенов по канону он null.
    element: grouped ? null : 'pyro',
    weaponType: init.weaponType,
    costType: init.costType,
    releaseDate: null,
    icon: `/icons/characters/${init.id}.webp`,
    maxConstellation: init.maxConstellation ?? 6,
    group: init.group ?? null,
    source: 'yatta'
  }
}

interface WeaponInit {
  id: number
  ru: string
  en: string
  rarity: 3 | 4 | 5
  type: WeaponType
  costType: WeaponCostType
}

function makeWeapon(init: WeaponInit): Weapon {
  return {
    id: init.id,
    gameId: `test-weapon-${init.id}`,
    name: { ru: init.ru, en: init.en },
    rarity: init.rarity,
    type: init.type,
    costType: init.costType,
    releaseDate: null,
    icon: `/icons/weapons/${init.id}.webp`,
    source: 'yatta'
  }
}

/** Персонажи по ключам: `CHARACTERS.mavuika.id` и т.д. */
export const CHARACTERS: Record<string, Character> = {
  mavuika: makeCharacter({ id: 1, ru: 'Мавуика', en: 'Mavuika', rarity: 5, weaponType: 'sword', costType: 'event_5' }),
  diluc: makeCharacter({ id: 2, ru: 'Дилюк', en: 'Diluc', rarity: 5, weaponType: 'claymore', costType: 'standard_5' }),
  chongyun: makeCharacter({ id: 3, ru: 'Чунь Юнь', en: 'Chongyun', rarity: 4, weaponType: 'claymore', costType: 'epic_4' }),
  xingqiu: makeCharacter({ id: 4, ru: 'Син Цю', en: 'Xingqiu', rarity: 4, weaponType: 'sword', costType: 'epic_4' }),
  beidou: makeCharacter({ id: 5, ru: 'Бэй Доу', en: 'Beidou', rarity: 4, weaponType: 'claymore', costType: 'epic_4' }),
  fischl: makeCharacter({ id: 6, ru: 'Фишль', en: 'Fischl', rarity: 4, weaponType: 'bow', costType: 'free_4' }),
  aloy: makeCharacter({ id: 7, ru: 'Элой', en: 'Aloy', rarity: 5, weaponType: 'bow', costType: 'free_5', maxConstellation: 0 }),
  travelerMale: makeCharacter({
    id: 8,
    ru: 'Путешественник',
    en: 'Traveler',
    rarity: 5,
    weaponType: 'sword',
    costType: 'traveler',
    maxConstellation: 0,
    group: 'traveler'
  }),
  travelerFemale: makeCharacter({
    id: 9,
    ru: 'Путешественница',
    en: 'Traveler',
    rarity: 5,
    weaponType: 'sword',
    costType: 'traveler',
    maxConstellation: 0,
    group: 'traveler'
  }),
  mannequinMale: makeCharacter({
    id: 10,
    ru: 'Манекен (м)',
    en: 'Mannequin (M)',
    rarity: 5,
    weaponType: 'sword',
    costType: 'free_5',
    maxConstellation: 0,
    group: 'mannequin'
  }),
  mannequinFemale: makeCharacter({
    id: 11,
    ru: 'Манекен (ж)',
    en: 'Mannequin (F)',
    rarity: 5,
    weaponType: 'sword',
    costType: 'free_5',
    maxConstellation: 0,
    group: 'mannequin'
  })
}

/** Оружие по ключам: `WEAPONS.sigSword.id` и т.д. */
export const WEAPONS: Record<string, Weapon> = {
  sigSword: makeWeapon({ id: 101, ru: 'Сигна меч', en: 'Signature Sword', rarity: 5, type: 'sword', costType: 'event_5' }),
  skywardBlade: makeWeapon({ id: 102, ru: 'Небесный меч', en: 'Skyward Blade', rarity: 5, type: 'sword', costType: 'standard_5' }),
  paidSword: makeWeapon({ id: 103, ru: 'Платное 4★', en: 'Paid 4★', rarity: 4, type: 'sword', costType: 'paid_4' }),
  freeSword: makeWeapon({ id: 104, ru: 'Бесплатный меч', en: 'Free Sword', rarity: 4, type: 'sword', costType: 'free_any' }),
  freeBow: makeWeapon({ id: 105, ru: 'Бесплатный лук', en: 'Free Bow', rarity: 4, type: 'bow', costType: 'free_any' }),
  freeClaymore: makeWeapon({ id: 106, ru: 'Бесплатный двуруч', en: 'Free Claymore', rarity: 4, type: 'claymore', costType: 'free_any' }),
  paidClaymore: makeWeapon({ id: 107, ru: 'Платный двуруч', en: 'Paid Claymore', rarity: 4, type: 'claymore', costType: 'paid_4' }),
  threeStarSword: makeWeapon({ id: 108, ru: '3★ меч', en: '3★ Sword', rarity: 3, type: 'sword', costType: 'free_any' })
}

/** Индексы `Map<id, …>` — та же форма, что отдаёт `useData()` (шаг 5). */
export const charactersIndex: CharacterIndex = new Map(Object.values(CHARACTERS).map((character) => [character.id, character]))
export const weaponsIndex: WeaponIndex = new Map(Object.values(WEAPONS).map((weapon) => [weapon.id, weapon]))

/** Пустой слот в том виде, в каком он лежит в отряде. */
export const emptySlot = (): TeamSlot => ({ charId: null, constellation: 0, level: 90, weaponId: null, refinement: 1 })

/** Слот с точечными правками — `makeSlot({ charId: CHARACTERS.mavuika.id })`. */
export const makeSlot = (patch: Partial<TeamSlot> = {}): TeamSlot => ({ ...emptySlot(), ...patch })

/** Отряд из до четырёх слотов; недостающие слоты — пустые. */
export function makeSquad(
  slots: readonly Partial<TeamSlot>[] = [],
  adjustments: readonly Adjustment[] = []
): SquadContent {
  const filled = [0, 1, 2, 3].map((index) => makeSlot(slots[index] ?? {}))
  return { slots: [filled[0], filled[1], filled[2], filled[3]], adjustments: [...adjustments] }
}

/** Строка «Учесть»: значение в четвертях плюс причина. */
export const adjustment = (quarters: number, reason = ''): Adjustment => ({ quarters, reason })

/** Сжатие произвольного JSON в код — для проверки битых и нестандартных payload'ов. */
export function packJson(json: string): string {
  return LZString.compressToBase64(json).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

/** Сжатие произвольного значения (не обязательно валидного) в код. */
export function packPayload(value: unknown): string {
  return packJson(JSON.stringify(value))
}

/** Базовый корректный payload v1: 4 пустых слота и без условий. */
export function validPayload(): { v: number; p: number[][]; a: [number, string][] } {
  return {
    v: 1,
    p: [
      [0, 0, 90, 0, 1, 0],
      [0, 0, 90, 0, 1, 0],
      [0, 0, 90, 0, 1, 0],
      [0, 0, 90, 0, 1, 0]
    ],
    a: []
  }
}
