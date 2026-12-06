/**
 * utils/validation.ts — проверки отряда и ответы на вопросы UI (шаг 4).
 *
 * Канон: assets/dev-steps/reference/les-rules.md (§2.4), reference/share-code.md (§6.4),
 * reference/data-model.md (§4.3), step-00-decisions.md (решения 9, 10).
 *
 * Правило модуля: ничего не бросаем и ничего не форматируем для пользователя.
 * Наружу уходят типизированные коды (`ValidationIssue['code']`), а тексты на RU/EN
 * подставляет интерфейс — так шаг 5/7 не зависят от формулировок.
 *
 * Два режима использования:
 * 1. `validateSquad()` — полный список проблем готового отряда (импорт кода, сохранение).
 * 2. `characterConflict()` / `weaponFitsCharacter()` — быстрые ответы каталогу:
 *    можно ли положить карточку в слот (disabled + бейдж «Уже в отряде»).
 */

import type { Adjustment, Character, SquadContent, TeamSlot, Weapon } from '~/types/les'
import {
  LEVELS,
  MAX_ADJUSTMENT_QUARTERS,
  MAX_ADJUSTMENTS,
  MAX_CONSTELLATION,
  MAX_REASON_LENGTH,
  MIN_ADJUSTMENT_QUARTERS,
  REFINEMENTS,
  type Level,
  type Refinement
} from './constants'
import type { CharacterIndex, WeaponIndex } from './cost'

/** Код проблемы. Сообщения на RU/EN — задача интерфейса (шаг 7). */
export type ValidationCode =
  | 'unknown_character'
  | 'unknown_weapon'
  | 'weapon_without_character'
  | 'weapon_mismatch'
  | 'duplicate_character'
  | 'duplicate_group'
  | 'constellation_out_of_range'
  | 'level_invalid'
  | 'refinement_invalid'
  | 'adjustment_out_of_range'
  | 'reason_too_long'
  | 'too_many_adjustments'

/** Найденная проблема: `slot` — индекс слота 0..3, `null` — проблема отряда целиком. */
export interface ValidationIssue {
  readonly code: ValidationCode
  readonly slot: number | null
}

/** Конфликт персонажа с уже выбранными в отряде (для disabled-состояний каталога). */
export type CharacterConflict = 'duplicate_character' | 'duplicate_group'

/** Длина строки в code points: эмодзи и составные символы считаются один раз. */
export function countCodePoints(value: string): number {
  let count = 0
  for (const _ of value) count += 1
  return count
}

/** Причина условия хранится без пробелов по краям (§5.3). */
export function normalizeReason(reason: string): string {
  return reason.trim()
}

/** Проверка, что число — допустимый уровень (90/95/100). */
export function isLevel(value: unknown): value is Level {
  return typeof value === 'number' && (LEVELS as readonly number[]).includes(value)
}

/** Проверка, что число — допустимое пробуждение (1..5). */
export function isRefinement(value: unknown): value is Refinement {
  return typeof value === 'number' && (REFINEMENTS as readonly number[]).includes(value)
}

/** Созвездие: целое 0..6 и не больше `maxConstellation` персонажа. */
export function isConstellationValid(constellation: number, maxConstellation: number): boolean {
  if (!Number.isInteger(constellation)) return false
  return constellation >= 0 && constellation <= Math.min(maxConstellation, MAX_CONSTELLATION)
}

/** Оружие подходит персонажу только по типу (меч — мечу, лук — луку). */
export function weaponFitsCharacter(weapon: Weapon, character: Character): boolean {
  return weapon.type === character.weaponType
}

/**
 * Конфликт персонажа с отрядом: тот же персонаж или вторая карточка той же группы
 * (два ГГ или два Манекена). `ignoreSlot` — слот, содержимое которого заменяется,
 * поэтому сам себя персонаж не конфликтует.
 */
export function characterConflict(
  charId: number,
  slots: readonly TeamSlot[],
  characters: CharacterIndex,
  ignoreSlot = -1
): CharacterConflict | null {
  const group = characters.get(charId)?.group ?? null
  let groupConflict = false

  for (let index = 0; index < slots.length; index += 1) {
    if (index === ignoreSlot) continue
    const otherId = slots[index].charId
    if (otherId === null) continue
    if (otherId === charId) return 'duplicate_character'
    if (group !== null && characters.get(otherId)?.group === group) groupConflict = true
  }

  return groupConflict ? 'duplicate_group' : null
}

/** Проблемы одного слота: неизвестные ID, диапазоны, дубликаты, тип оружия. */
export function validateSlot(
  slot: TeamSlot,
  index: number,
  slots: readonly TeamSlot[],
  characters: CharacterIndex,
  weapons: WeaponIndex
): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  const character = slot.charId === null ? null : characters.get(slot.charId) ?? null
  const weapon = slot.weaponId === null ? null : weapons.get(slot.weaponId) ?? null

  if (slot.charId !== null && character === null) issues.push({ code: 'unknown_character', slot: index })
  if (slot.charId === null && slot.weaponId !== null) issues.push({ code: 'weapon_without_character', slot: index })
  if (!isLevel(slot.level)) issues.push({ code: 'level_invalid', slot: index })

  if (character !== null) {
    if (!isConstellationValid(slot.constellation, character.maxConstellation)) {
      issues.push({ code: 'constellation_out_of_range', slot: index })
    }
    // Сравниваем только с предыдущими слотами: иначе дубликат «подсветился» бы
    // в обоих слотах, а UI нужен бейдж «Уже в отряде» на втором выборе.
    const conflict = characterConflict(character.id, slots.slice(0, index), characters)
    if (conflict !== null) issues.push({ code: conflict, slot: index })
  }

  if (slot.weaponId !== null) {
    if (weapon === null) issues.push({ code: 'unknown_weapon', slot: index })
    else {
      if (!isRefinement(slot.refinement)) issues.push({ code: 'refinement_invalid', slot: index })
      if (character !== null && !weaponFitsCharacter(weapon, character)) {
        issues.push({ code: 'weapon_mismatch', slot: index })
      }
    }
  }

  return issues
}

/** Проблемы блока «Учесть»: количество, диапазон значений, длина причины. */
export function validateAdjustments(adjustments: readonly Adjustment[]): ValidationIssue[] {
  const issues: ValidationIssue[] = []

  if (adjustments.length > MAX_ADJUSTMENTS) issues.push({ code: 'too_many_adjustments', slot: null })

  for (const adjustment of adjustments) {
    const { quarters, reason } = adjustment
    if (
      !Number.isInteger(quarters) ||
      quarters < MIN_ADJUSTMENT_QUARTERS ||
      quarters > MAX_ADJUSTMENT_QUARTERS
    ) {
      issues.push({ code: 'adjustment_out_of_range', slot: null })
    }
    if (countCodePoints(normalizeReason(reason)) > MAX_REASON_LENGTH) {
      issues.push({ code: 'reason_too_long', slot: null })
    }
  }

  return issues
}

/** Полная проверка отряда. Пустой массив — отряд корректен. */
export function validateSquad(squad: SquadContent, characters: CharacterIndex, weapons: WeaponIndex): ValidationIssue[] {
  const issues: ValidationIssue[] = []

  squad.slots.forEach((slot, index) => {
    issues.push(...validateSlot(slot, index, squad.slots, characters, weapons))
  })
  issues.push(...validateAdjustments(squad.adjustments))

  return issues
}
