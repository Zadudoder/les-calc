/**
 * utils/shareCode.ts — код отряда v1: кодирование, декодирование, ошибки (шаг 4).
 *
 * Канон: assets/dev-steps/reference/share-code.md (§6.1–6.5, §6.7–6.8).
 * Интерфейс — шаг 7 (`CodeImport`, `CopyCodeButton`), здесь только чистое ядро.
 *
 * Формат v1 (до сжатия):
 *   { v: 1, p: [[charId, constellation, level, weaponId, refinement, 0] × 4], a: [[quarters, reason]] }
 *
 * `compressToBase64` (lz-string) выбран вместо `btoa(JSON.stringify(...))`: работает
 * с кириллицей и даёт код в 2–4 раза короче. Алфавит приводим к URL-safe, padding убираем.
 */

import LZString from 'lz-string'
import type { Adjustment, SquadContent, TeamSlot } from '~/types/les'
import {
  MAX_ADJUSTMENT_QUARTERS,
  MAX_ADJUSTMENTS,
  MAX_CONSTELLATION,
  MAX_REASON_LENGTH,
  MAX_SHARE_CODE_LENGTH,
  MIN_ADJUSTMENT_QUARTERS,
  SHARE_CODE_VERSION,
  SLOT_COUNT
} from './constants'
import type { CharacterIndex, WeaponIndex } from './cost'
import {
  countCodePoints,
  isLevel,
  isRefinement,
  normalizeReason,
  validateSquad,
  type ValidationIssue
} from './validation'

/** Коды ошибок кодека. Тексты на RU/EN — в шаге 7, ядро их не знает. */
export type ShareCodeErrorCode =
  | 'empty'
  | 'too_long'
  | 'invalid_alphabet'
  | 'decode_failed'
  | 'version'
  | 'unknown_character'
  | 'unknown_weapon'
  | 'weapon_without_character'
  | 'weapon_mismatch'
  | 'duplicate_character'
  | 'duplicate_group'
  | 'too_many_adjustments'

/** Ошибка разбора кода: всегда `instanceof CodeError` и с машинным `code`. */
export class CodeError extends Error {
  readonly code: ShareCodeErrorCode

  constructor(code: ShareCodeErrorCode) {
    super(code)
    this.name = 'CodeError'
    this.code = code
  }
}

/** Что нужно декодеру, чтобы отличить «неизвестный ID» от «повреждённый код». */
export interface CodeContext {
  readonly characters: CharacterIndex
  readonly weapons: WeaponIndex
}

const BASE64URL_ALPHABET = /^[A-Za-z0-9_-]+$/

const toBase64Url = (base64: string): string =>
  base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

const fromBase64Url = (value: string): string => value.replace(/-/g, '+').replace(/_/g, '/')

/** Проблемы валидации → коды ошибок кодека. Диапазоны полей значат «код повреждён». */
function toCodeError(issue: ValidationIssue): CodeError {
  switch (issue.code) {
    case 'unknown_character':
      return new CodeError('unknown_character')
    case 'unknown_weapon':
      return new CodeError('unknown_weapon')
    case 'weapon_without_character':
      return new CodeError('weapon_without_character')
    case 'weapon_mismatch':
      return new CodeError('weapon_mismatch')
    case 'duplicate_character':
      return new CodeError('duplicate_character')
    case 'duplicate_group':
      return new CodeError('duplicate_group')
    case 'too_many_adjustments':
      return new CodeError('too_many_adjustments')
    case 'constellation_out_of_range':
    case 'level_invalid':
    case 'refinement_invalid':
    case 'adjustment_out_of_range':
    case 'reason_too_long':
      return new CodeError('decode_failed')
  }
}

// --- Кодирование ---

/**
 * Отряд → строка кода. `id` отряда, номер, фильтры и язык в код не попадают (§6.1).
 * Причина условия обрезается по краям — код хранит уже нормализованный текст.
 */
export function encodeSquad(squad: SquadContent): string {
  const payload = {
    v: SHARE_CODE_VERSION,
    p: squad.slots.map((slot) => [
      slot.charId ?? 0,
      slot.constellation,
      slot.level,
      slot.weaponId ?? 0,
      slot.refinement,
      0 // selectorFlag: зарезервирован под будущий селектор, в v1 всегда 0
    ]),
    a: squad.adjustments.map((adjustment) => [adjustment.quarters, normalizeReason(adjustment.reason)])
  }

  return toBase64Url(LZString.compressToBase64(JSON.stringify(payload)))
}

// --- Декодирование ---

/**
 * Строка кода → содержимое отряда (без `id`; его присваивает `useSquads`, шаг 6).
 *
 * Проверки идут в порядке §6.4: сначала сама строка, потом структура, потом данные
 * (`characters`/`weapons`): неизвестный ID — отдельная ошибка, а вот выпавшее из
 * диапазона число уже значит «код повреждён».
 *
 * @throws {CodeError} всегда с машинным `code`, без сторонних исключений.
 */
export function decodeSquad(code: string, context: CodeContext): SquadContent {
  const normalized = code.replace(/\s+/g, '')
  if (normalized.length === 0) throw new CodeError('empty')
  if (normalized.length > MAX_SHARE_CODE_LENGTH) throw new CodeError('too_long')
  if (!BASE64URL_ALPHABET.test(normalized)) throw new CodeError('invalid_alphabet')

  const payload = readPayload(decompressToJson(normalized))
  const squad: SquadContent = { slots: payload.slots, adjustments: payload.adjustments }

  const issue = validateSquad(squad, context.characters, context.weapons)[0]
  if (issue !== undefined) throw toCodeError(issue)

  return squad
}

const isInteger = (value: unknown): value is number => typeof value === 'number' && Number.isInteger(value)
const isId = (value: unknown): value is number => isInteger(value) && value >= 0

/** Base64URL без padding → распакованный JSON. Ошибки lz-string не выходят наружу. */
function decompressToJson(normalized: string): string {
  const base64 = fromBase64Url(normalized)
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)

  let json: string | null = null
  try {
    json = LZString.decompressFromBase64(padded)
  } catch {
    json = null
  }

  if (!json) throw new CodeError('decode_failed')
  return json
}

/** JSON → проверенная структура v1. Всё, что не совпало с форматом, — `decode_failed`. */
function readPayload(json: string): SquadContent {
  let parsed: unknown
  try {
    parsed = JSON.parse(json)
  } catch {
    throw new CodeError('decode_failed')
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new CodeError('decode_failed')
  }

  const record = parsed as Record<string, unknown>
  const version = record.v

  if (typeof version === 'number' && version > SHARE_CODE_VERSION) throw new CodeError('version')
  if (version !== SHARE_CODE_VERSION) throw new CodeError('decode_failed')

  const rawSlots = record.p
  if (!Array.isArray(rawSlots) || rawSlots.length !== SLOT_COUNT) throw new CodeError('decode_failed')

  const slots = (rawSlots as unknown[]).map(readSlot)
  const adjustments = readAdjustments(record.a)

  return { slots: [slots[0], slots[1], slots[2], slots[3]], adjustments }
}

/** Один слот: 6 чисел, все значения в своих диапазонах. */
function readSlot(raw: unknown): TeamSlot {
  if (!Array.isArray(raw) || raw.length !== 6) throw new CodeError('decode_failed')

  const [charId, constellation, level, weaponId, refinement, selectorFlag] = raw as unknown[]

  if (!isId(charId) || !isId(weaponId)) throw new CodeError('decode_failed')
  if (!isInteger(constellation) || constellation < 0 || constellation > MAX_CONSTELLATION) {
    throw new CodeError('decode_failed')
  }
  if (!isLevel(level)) throw new CodeError('decode_failed')
  if (!isRefinement(refinement)) throw new CodeError('decode_failed')
  if (selectorFlag !== 0) throw new CodeError('decode_failed')

  return {
    charId: charId === 0 ? null : charId,
    constellation,
    level,
    weaponId: weaponId === 0 ? null : weaponId,
    refinement
  }
}

/** Блок «Учесть»: массив до 10 пар `[quarters, reason]`. */
function readAdjustments(raw: unknown): Adjustment[] {
  if (!Array.isArray(raw)) throw new CodeError('decode_failed')
  if (raw.length > MAX_ADJUSTMENTS) throw new CodeError('too_many_adjustments')

  return (raw as unknown[]).map(readAdjustment)
}

/** Одна строка «Учесть»: значение −28..−1, причина — строка до 32 code points. */
function readAdjustment(raw: unknown): Adjustment {
  if (!Array.isArray(raw) || raw.length !== 2) throw new CodeError('decode_failed')

  const [quarters, reason] = raw as unknown[]
  if (!isInteger(quarters) || quarters < MIN_ADJUSTMENT_QUARTERS || quarters > MAX_ADJUSTMENT_QUARTERS) {
    throw new CodeError('decode_failed')
  }
  if (typeof reason !== 'string') throw new CodeError('decode_failed')

  const normalized = normalizeReason(reason)
  if (countCodePoints(normalized) > MAX_REASON_LENGTH) throw new CodeError('decode_failed')

  return { quarters, reason: normalized }
}
