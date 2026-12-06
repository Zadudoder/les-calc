/**
 * utils/storage.ts — сохранение отрядов между перезагрузками (шаг 6).
 *
 * Канон: assets/dev-steps/step-06-squad-actions.md §7.8 и §3.6.10.
 *
 * Формат в localStorage — `les:squads:v1`:
 *   { v: 1, squads: [{ id, slots: [{ charId, constellation, level, weaponId, refinement } × 4], adjustments: [{ quarters, reason }] }] }
 *
 * Модуль чистый: ни `window`, ни Vue. Чтение/запись и тосты — в `useSquads` (шаг 6).
 * Разбор намеренно снисходительный: одна испорченная строка не должна уносить весь
 * список отрядов. «Битым» считается только то, из чего не выжил ни один отряд, —
 * тогда `useSquads` сохраняет копию и начинает с чистого листа (§7.8).
 */

import type { Character, Squad, TeamSlot, Adjustment } from '~/types/les'
import {
  MAX_ADJUSTMENTS,
  MAX_ADJUSTMENT_QUARTERS,
  MAX_CONSTELLATION,
  MAX_REASON_LENGTH,
  MAX_SQUADS,
  MIN_ADJUSTMENT_QUARTERS,
  SLOT_COUNT
} from './constants'
import type { CharacterIndex, WeaponIndex } from './cost'
import { countCodePoints, isLevel, isRefinement, normalizeReason } from './validation'

/** Ключ сохранения. Версия — в имени, поэтому старый формат не перепутается с новым. */
export const SQUADS_STORAGE_KEY = 'les:squads:v1'

/** Версия содержимого (не формата кода): растёт только вместе с форматом сохранения. */
export const SQUADS_STORAGE_VERSION = 1

/** Префикс резервной копии битых данных: `les:squads:broken-<timestamp>`. */
export const SQUADS_BACKUP_PREFIX = 'les:squads:broken-'

/**
 * Что нужно разбору, чтобы отличить «данные устарели» от «данные испорчены»:
 * индексы каталога и фабрика id (их нет в сохранении, если файл правили руками).
 */
export interface StorageContext {
  readonly characters: CharacterIndex
  readonly weapons: WeaponIndex
  readonly createId: () => string
}

/** Результат разбора: пусто (первый визит), нормально (есть отряды) или полностью бито. */
export type StoredSquads =
  | { readonly status: 'empty' }
  | { readonly status: 'ok'; readonly squads: Squad[] }
  | { readonly status: 'broken' }

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isInteger = (value: unknown): value is number => typeof value === 'number' && Number.isInteger(value)

/** Отряды → строка для localStorage. Поля перечислены явно: лишнее не попадёт в файл. */
export function serializeSquads(squads: readonly Squad[]): string {
  return JSON.stringify({
    v: SQUADS_STORAGE_VERSION,
    squads: squads.map((squad) => ({
      id: squad.id,
      slots: squad.slots.map((slot) => ({
        charId: slot.charId,
        constellation: slot.constellation,
        level: slot.level,
        weaponId: slot.weaponId,
        refinement: slot.refinement
      })),
      adjustments: squad.adjustments.map((adjustment) => ({
        quarters: adjustment.quarters,
        reason: adjustment.reason
      }))
    }))
  })
}

/** Строка из localStorage → отряды. Ничего не бросает: любая ошибка — `broken`. */
export function parseStoredSquads(raw: string | null, context: StorageContext): StoredSquads {
  if (raw === null || raw.trim() === '') return { status: 'empty' }

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return { status: 'broken' }
  }

  if (!isRecord(parsed)) return { status: 'broken' }
  // Версия не наша (старая или из будущего) — читать наугад опаснее, чем сохранить копию.
  if (parsed.v !== SQUADS_STORAGE_VERSION) return { status: 'broken' }
  if (!Array.isArray(parsed.squads)) return { status: 'broken' }
  if (parsed.squads.length === 0) return { status: 'ok', squads: [] }

  const squads: Squad[] = []
  const usedIds = new Set<string>()

  for (const item of parsed.squads) {
    if (squads.length >= MAX_SQUADS) break
    const squad = readSquad(item, context)
    if (squad === null) continue
    // Одинаковые id сломали бы ключи списка: второй такой отряд получает новый.
    if (usedIds.has(squad.id)) squad.id = context.createId()
    usedIds.add(squad.id)
    squads.push(squad)
  }

  if (squads.length === 0) return { status: 'broken' }
  return { status: 'ok', squads }
}

/** Один отряд. `null` — структура непоправима (нет четырёх слотов). */
function readSquad(raw: unknown, context: StorageContext): Squad | null {
  if (!isRecord(raw)) return null

  const rawSlots = raw.slots
  if (!Array.isArray(rawSlots) || rawSlots.length !== SLOT_COUNT) return null

  const slots: TeamSlot[] = []
  for (const rawSlot of rawSlots) {
    const slot = readSlot(rawSlot, context)
    if (slot === null) return null
    slots.push(slot)
  }

  const adjustments = readAdjustments(raw.adjustments)
  if (adjustments === null) return null

  return {
    id: typeof raw.id === 'string' && raw.id.length > 0 ? raw.id : context.createId(),
    slots: [slots[0], slots[1], slots[2], slots[3]],
    adjustments
  }
}

/**
 * Один слот. Неизвестный персонаж или неподходящее оружие — не повод терять отряд:
 * такие поля просто становятся пустыми (данные могли обновиться патчем).
 */
function readSlot(raw: unknown, context: StorageContext): TeamSlot | null {
  if (!isRecord(raw)) return null

  const character = readCharacter(raw.charId, context)
  const weapon = readWeapon(raw.weaponId, raw.refinement, character, context)

  return {
    charId: character?.id ?? null,
    constellation: readConstellation(raw.constellation, character),
    level: isLevel(raw.level) ? raw.level : 90,
    weaponId: weapon?.id ?? null,
    refinement: weapon?.refinement ?? 1
  }
}

function readCharacter(rawId: unknown, context: StorageContext): Character | null {
  if (!isInteger(rawId) || rawId <= 0) return null
  return context.characters.get(rawId) ?? null
}

/** Оружие без персонажа, чужого типа или с неизвестным id — просто убираем. */
function readWeapon(
  rawId: unknown,
  rawRefinement: unknown,
  character: Character | null,
  context: StorageContext
): { id: number; refinement: TeamSlot['refinement'] } | null {
  if (character === null || !isInteger(rawId) || rawId <= 0) return null
  const weapon = context.weapons.get(rawId)
  if (weapon === undefined || weapon.type !== character.weaponType) return null
  return { id: weapon.id, refinement: isRefinement(rawRefinement) ? rawRefinement : 1 }
}

/** Созвездие: только в пределах персонажа. Испорченное значение — C0. */
function readConstellation(value: unknown, character: Character | null): number {
  if (character === null) return 0
  const max = Math.min(character.maxConstellation, MAX_CONSTELLATION)
  if (!isInteger(value) || value < 0 || value > max) return 0
  return value
}

/** Блок «Учесть»: до 10 строк, каждая полностью проверяется. `null` — не массив. */
function readAdjustments(raw: unknown): Adjustment[] | null {
  if (raw === undefined || raw === null) return []
  if (!Array.isArray(raw)) return null

  const adjustments: Adjustment[] = []
  for (const item of raw) {
    if (adjustments.length >= MAX_ADJUSTMENTS) break
    const adjustment = readAdjustment(item)
    if (adjustment !== null) adjustments.push(adjustment)
  }
  return adjustments
}

function readAdjustment(raw: unknown): Adjustment | null {
  if (!isRecord(raw)) return null

  const { quarters, reason } = raw
  if (!isInteger(quarters) || quarters < MIN_ADJUSTMENT_QUARTERS || quarters > MAX_ADJUSTMENT_QUARTERS) {
    return null
  }
  if (typeof reason !== 'string') return null

  return { quarters, reason: truncateReason(normalizeReason(reason)) }
}

/** Длина причины — в code points: кириллица и эмодзи считаются одинаково. */
function truncateReason(reason: string): string {
  if (countCodePoints(reason) <= MAX_REASON_LENGTH) return reason
  return Array.from(reason).slice(0, MAX_REASON_LENGTH).join('')
}
