/**
 * utils/cost.ts — расчёт LES в четвертях (шаг 4).
 *
 * Канон: assets/dev-steps/reference/calculation.md (§5.1–5.3), таблица начислений —
 * assets/dev-steps/reference/les-rules.md (§2.2). Тесты — tests/unit/cost.spec.ts.
 *
 * Дробей нет: снаружи формат `utils/format.ts`, внутри — целые четверти.
 * `chars`/`weapons` — индексы `Map<id, …>`, собранные из data/*.json один раз (шаг 5).
 */

import type { Adjustment, Character, CharacterCostType, SquadContent, TeamSlot, Weapon } from '~/types/les'
import { LEVEL_QUARTERS, MAX_CONSTELLATION, QUARTERS_PER_POINT, type Level, type Refinement } from './constants'

/** Стоимость в четвертях: 4 = 1 очко LES. */
export type Quarters = number

/** Индексы данных по внутреннему `id` (не по `gameId`). */
export type CharacterIndex = ReadonlyMap<number, Character>
export type WeaponIndex = ReadonlyMap<number, Weapon>

// --- Таблицы начислений (§5.2) ---

const EVENT_5: readonly Quarters[] = [4, 8, 12, 16, 20, 24, 28] // C0..C6, 1 за копию
const STANDARD_5: readonly Quarters[] = [0, 0, 2, 2, 4, 4, 8] // C0C1=0, C2C3=0,5, C4C5=1, C6=2
const EPIC_4: readonly Quarters[] = [0, 0, 0, 1, 2, 3, 4] // с C3 по +0,25
const FREE_4: readonly Quarters[] = [0, 0, 0, 0, 0, 0, 0] // 10 бесплатных 4★
const FREE_5: readonly Quarters[] = [0, 0, 0, 0, 0, 0, 0] // Элой, Манекены: копии 0, maxConstellation 0
const TRAVELER: readonly Quarters[] = [0, 0, 0, 0, 0, 0, 0] // ГГ: копии 0, maxConstellation 0

const CHARACTER_QUARTERS: Record<CharacterCostType, readonly Quarters[]> = {
  event_5: EVENT_5,
  standard_5: STANDARD_5,
  epic_4: EPIC_4,
  free_4: FREE_4,
  free_5: FREE_5,
  traveler: TRAVELER
}

// --- Слоты и поля ---

/** Надбавка за уровень: 90 → 0, 95 → 2 четверти, 100 → 4 четверти. */
export function levelQuarters(level: Level): Quarters {
  return LEVEL_QUARTERS[level] ?? 0
}

/** Копии персонажа + уровень. Не знает про L/E — это решает `slotQuarters`. */
export function characterQuarters(char: Character, constellation: number, level: Level): Quarters {
  // Неизвестный costType в данных — не повод падать всей странице: считаем как 0.
  const table = CHARACTER_QUARTERS[char.costType] ?? TRAVELER
  return table[clampConstellation(constellation, char.maxConstellation)] + levelQuarters(level)
}

/** Стоимость оружия в четвертях: 5★ ивент 1/копия, 5★ стандарт 0,5/копия, платное 4★ с R2, бесплатное 0. */
export function weaponQuarters(weapon: Weapon, refinement: Refinement): Quarters {
  const r = clampRefinement(refinement)
  switch (weapon.costType) {
    case 'event_5':
      return r * QUARTERS_PER_POINT // R1=4 ... R5=20
    case 'standard_5':
      return r * 2 // R1=2 ... R5=10
    case 'paid_4':
      return r - 1 // R1=0 ... R5=4
    case 'free_any':
      return 0
  }
}

/** Разбивка одного слота: `LES = L + E`, условия сюда не входят. */
export interface SlotQuarters {
  L: Quarters
  E: Quarters
}

/**
 * Вклад слота в L и E. Стоимость идёт в L для 5★ и в E для 4★;
 * поэтому уровень 95/100 5★ персонажа попадает в L, а 4★ — в E.
 */
export function slotQuarters(slot: TeamSlot, characters: CharacterIndex, weapons: WeaponIndex): SlotQuarters {
  const character = slot.charId === null ? null : characters.get(slot.charId) ?? null
  const weapon = slot.weaponId === null ? null : weapons.get(slot.weaponId) ?? null

  const charQuarters = character ? characterQuarters(character, slot.constellation, slot.level) : 0
  const weaponQuartersValue = weapon ? weaponQuarters(weapon, slot.refinement) : 0

  return {
    L:
      (character !== null && character.rarity === 5 ? charQuarters : 0) +
      (weapon !== null && weapon.rarity === 5 ? weaponQuartersValue : 0),
    E:
      (character !== null && character.rarity === 4 ? charQuarters : 0) +
      (weapon !== null && weapon.rarity === 4 ? weaponQuartersValue : 0)
  }
}

// --- Отряд ---

/** Итоги отряда. `total` не бывает меньше нуля, `rawTotal` — бывает (§5.3). */
export interface SquadTotals {
  L: Quarters
  E: Quarters
  conditions: Quarters
  rawTotal: Quarters
  total: Quarters
}

/** Сумма строк «Учесть» (отрицательная или 0). */
export function conditionsQuarters(adjustments: readonly Adjustment[]): Quarters {
  return adjustments.reduce((sum, adjustment) => sum + adjustment.quarters, 0)
}

/**
 * Полный расчёт отряда: `LES = L + E + условия`.
 * Условия не распределяются по L/E — так разбивка не искажается.
 * Если `rawTotal < 0`, `total = 0`, а UI показывает предупреждение по `rawTotal`.
 */
export function squadTotals(squad: SquadContent, characters: CharacterIndex, weapons: WeaponIndex): SquadTotals {
  let L: Quarters = 0
  let E: Quarters = 0

  for (const slot of squad.slots) {
    const quarters = slotQuarters(slot, characters, weapons)
    L += quarters.L
    E += quarters.E
  }

  const conditions = conditionsQuarters(squad.adjustments)
  const rawTotal = L + E + conditions

  return { L, E, conditions, rawTotal, total: Math.max(0, rawTotal) }
}

// --- Нормализация входных чисел ---

/** Обрезает созвездие до `0..maxConstellation`; `NaN`/дроби не ломают таблицу. */
export function clampConstellation(constellation: number, maxConstellation: number): number {
  if (!Number.isFinite(constellation)) return 0
  const max = Math.min(maxConstellation, MAX_CONSTELLATION)
  return Math.min(Math.max(Math.trunc(constellation), 0), max)
}

/** Обрезает пробуждение до `1..5`. */
export function clampRefinement(refinement: number): Refinement {
  if (!Number.isFinite(refinement)) return 1
  return Math.min(Math.max(Math.trunc(refinement), 1), 5) as Refinement
}
