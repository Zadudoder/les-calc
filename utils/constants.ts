/**
 * utils/constants.ts — лимиты и структура LES в одном месте (шаг 4).
 *
 * Канон: assets/dev-steps/reference/calculation.md (§5.1, §5.3),
 * assets/dev-steps/reference/share-code.md (§6.2, §6.4),
 * assets/dev-steps/step-00-decisions.md (решения 9, 10, 14).
 *
 * Значения здесь — не «настройки на глаз», а зафиксированные правила продукта:
 * если меняется лимит, меняется и канон, и тесты `tests/unit`.
 */

import type { ElementType, WeaponType } from '~/types/les'

/** Четвертей в одном очке LES: `1 = 4` четверти, `0,25 = 1` четверть. */
export const QUARTERS_PER_POINT = 4

/** Отрядов на странице: кнопка «Отряды +» блокируется на десятом. */
export const MAX_SQUADS = 10

/** Слотов в отряде. Число фиксировано форматом кода v1 (§6.2). */
export const SLOT_COUNT = 4

/** Максимум созвездий у обычного персонажа. */
export const MAX_CONSTELLATION = 6

/** Допустимые уровни персонажа (селект в карточке слота). */
export const LEVELS = [90, 95, 100] as const

/** Уровень персонажа: 90, 95 или 100. */
export type Level = (typeof LEVELS)[number]

/**
 * Надбавка за уровень в четвертях: 90 → 0, 95 → +0,5, 100 → +1.
 * Надбавка идёт в L для 5★ и в E для 4★ — решает `utils/cost.ts`, здесь только числа.
 */
export const LEVEL_QUARTERS: Record<Level, number> = { 90: 0, 95: 2, 100: 4 }

/** Допустимые пробуждения оружия (R1..R5). */
export const REFINEMENTS = [1, 2, 3, 4, 5] as const

/** Пробуждение оружия: 1..5. */
export type Refinement = (typeof REFINEMENTS)[number]

/** Максимум строк «Учесть» на отряд. */
export const MAX_ADJUSTMENTS = 10

/** Минимум одного условия в четвертях: −7 очков. */
export const MIN_ADJUSTMENT_QUARTERS = -28

/** Максимум одного условия в четвертях: −0,25 очка. Ноль не хранится — строка удаляется. */
export const MAX_ADJUSTMENT_QUARTERS = -1

/** Лимит причины условия: 32 символа (считаем по code points, не по UTF-16). */
export const MAX_REASON_LENGTH = 32

/**
 * Задержка записи отрядов в localStorage (§7.8): 300 мс после последнего изменения.
 * Без неё каждый клик по степперу писал бы весь список.
 */
export const STORAGE_SAVE_DEBOUNCE_MS = 300

/** Лимит входного поля кода и самого кода (§6.4). */
export const MAX_SHARE_CODE_LENGTH = 4096

/** Версия формата кода, которую пишет `encodeSquad`. */
export const SHARE_CODE_VERSION = 1

/** Все элементы игры в порядке фильтра каталога (шаг 5). */
export const ELEMENT_TYPES: readonly ElementType[] = ['pyro', 'hydro', 'anemo', 'electro', 'dendro', 'cryo', 'geo']

/** Все типы оружия в порядке подписей и фильтра. */
export const WEAPON_TYPES: readonly WeaponType[] = ['sword', 'claymore', 'polearm', 'bow', 'catalyst']

/**
 * Значение новой строки «Учесть»: −1 очко = −4 четверти (§3.6.7).
 * Строка появляется уже заполненной — пользователю чаще всего нужно именно −1.
 */
export const DEFAULT_ADJUSTMENT_QUARTERS = -4

/** Шаг степпера условий: 0,25 очка = 1 четверть (§3.6.7). */
export const ADJUSTMENT_STEP_QUARTERS = 1
