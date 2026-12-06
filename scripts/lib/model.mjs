// scripts/lib/model.mjs — классификация, сборка и проверки данных.
// Никакой записи файлов здесь нет: build и validate вызывают эти функции.

import fs from 'node:fs/promises'
import path from 'node:path'
import {
  CHARACTER_COSTS,
  ELEMENT_TYPES,
  FREE_4_CHARACTERS,
  MANNEQUIN_IDS,
  ROOT,
  STANDARD_5_CHARACTERS,
  STANDARD_5_WEAPONS,
  TRAVELER_IDS,
  WEAPON_COSTS,
  WEAPON_TYPE_LIST,
  iconPath
} from './canon.mjs'

const has = (list, value) => list.includes(value)

/** costType персонажа: override -> списки -> дефолт по редкости. */
export function classifyCharacter(record) {
  const { gameId, nameEn, rarity } = record
  if (has(TRAVELER_IDS, gameId)) return 'traveler'
  if (has(MANNEQUIN_IDS, gameId)) return 'free_5'
  if (nameEn === 'Aloy') return 'free_5'
  if (has(STANDARD_5_CHARACTERS, nameEn)) return 'standard_5'
  if (rarity === 5) return 'event_5'
  if (has(FREE_4_CHARACTERS, nameEn)) return 'free_4'
  return 'epic_4'
}

/** costType оружия: 5★ -> стандартный список / ивент; 4★ и 3★ -> free_any (paid_4 только в overrides). */
export function classifyWeapon(record) {
  const { nameEn, rarity } = record
  if (has(STANDARD_5_WEAPONS, nameEn)) return 'standard_5'
  if (rarity === 5) return 'event_5'
  return 'free_any'
}

export const defaultConstellation = (record) =>
  record.gameId === '10000062' || has(TRAVELER_IDS, record.gameId) || has(MANNEQUIN_IDS, record.gameId)
    ? 0
    : 6

/** Собираем characters/weapons из нормализованного снимка + overrides, без записи на диск. */
export function assemble(normalized, overrides, idMap) {
  const errors = []
  const nextIds = { characters: maxId(idMap.characters), weapons: maxId(idMap.weapons) }
  const used = { characters: new Set(Object.values(idMap.characters)), weapons: new Set(Object.values(idMap.weapons)) }

  const assignId = (kind, gameId) => {
    const existing = idMap[kind][gameId]
    if (existing) return existing
    let id = nextIds[kind]
    do {
      id += 1
    } while (used[kind].has(id))
    nextIds[kind] = id
    used[kind].add(id)
    idMap[kind][gameId] = id
    return id
  }

  const overrideFor = (kind, gameId) => ({ ...overrides[kind]?.[gameId] })

  const characters = normalized.characters.map((record) => {
    const ov = overrideFor('characters', record.gameId)
    const costType = ov.costType ?? classifyCharacter(record)
    const id = assignId('characters', record.gameId)
    return {
      id,
      gameId: record.gameId,
      name: { ru: record.nameRu, en: record.nameEn },
      rarity: record.rarity,
      element: record.element,
      weaponType: record.weaponType,
      costType,
      releaseDate: ov.releaseDate ?? record.releaseDate ?? null,
      icon: iconPath('characters', record.gameId),
      maxConstellation: ov.maxConstellation ?? defaultConstellation(record),
      group: record.group ?? null,
      source: 'yatta'
    }
  })

  const weapons = normalized.weapons.map((record) => {
    const ov = overrideFor('weapons', record.gameId)
    const costType = ov.costType ?? classifyWeapon(record)
    const id = assignId('weapons', record.gameId)
    return {
      id,
      gameId: record.gameId,
      name: { ru: record.nameRu, en: record.nameEn },
      rarity: record.rarity,
      type: record.weaponType,
      costType,
      releaseDate: ov.releaseDate ?? record.releaseDate ?? null,
      icon: iconPath('weapons', record.gameId),
      source: 'yatta'
    }
  })

  for (const kind of ['characters', 'weapons']) {
    for (const record of normalized[kind]) {
      if (!overrideFor(kind, record.gameId).costType) continue
      const allowed = kind === 'characters' ? CHARACTER_COSTS : WEAPON_COSTS
      const value = overrideFor(kind, record.gameId).costType
      if (!has(allowed, value)) {
        errors.push(`${record.gameId}: costType "${value}" недопустим для ${kind}`)
      }
    }
  }

  // Канонические списки не должны «промахиваться» из-за опечатки в имени.
  for (const name of [...STANDARD_5_CHARACTERS, ...FREE_4_CHARACTERS]) {
    if (!normalized.characters.some((c) => c.nameEn === name)) {
      errors.push(`Канoн-список персонажей: "${name}" не найден в снимке`)
    }
  }
  for (const name of STANDARD_5_WEAPONS) {
    if (!normalized.weapons.some((w) => w.nameEn === name)) {
      errors.push(`Канoн-список оружия: "${name}" не найден в снимке`)
    }
  }

  const version = {
    gameVersion: normalized.gameVersion,
    snapshotDate: normalized.snapshotDate,
    source: normalized.source,
    counts: { characters: characters.length, weapons: weapons.length }
  }

  return { characters, weapons, version, idMap, errors }
}

function maxId(map) {
  const values = Object.values(map)
  return values.length ? Math.max(...values) : 0
}

/** Полный список проверок из 4.7. Возвращает { errors, unmarked, counts }. */
export async function validate({ characters, weapons, overrides = {} }) {
  const errors = []
  const unmarked = []
  const isReviewed = (kind, gameId) => overrides?.[kind]?.[gameId]?.reviewed === true

  const seenIds = { characters: new Set(), weapons: new Set() }
  const seenGameIds = new Set()

  const checkCommon = (list, kind, allowedCosts) => {
    for (const record of list) {
      const label = `${kind} ${record.gameId} ${record.name?.ru ?? '?'}`
      if (seenIds[kind].has(record.id)) errors.push(`${label}: id ${record.id} дублируется`)
      seenIds[kind].add(record.id)
      if (seenGameIds.has(record.gameId)) errors.push(`${label}: gameId дублируется`)
      seenGameIds.add(record.gameId)

      if (!record.name?.ru?.trim()) errors.push(`${label}: пустое RU-имя`)
      if (!record.name?.en?.trim()) errors.push(`${label}: пустое EN-имя`)
      if (![3, 4, 5].includes(record.rarity)) errors.push(`${label}: rarity ${record.rarity}`)
      if (!has(WEAPON_TYPE_LIST, record.weaponType ?? record.type)) {
        errors.push(`${label}: тип оружия "${record.type ?? record.weaponType}"`)
      }
      if (!has(allowedCosts, record.costType)) errors.push(`${label}: costType "${record.costType}"`)
      if (record.releaseDate !== null && Number.isNaN(Date.parse(record.releaseDate))) {
        errors.push(`${label}: releaseDate "${record.releaseDate}"`)
      }
    }
  }

  for (const record of characters) {
    if (!has(ELEMENT_TYPES, record.element) && record.element !== null) {
      errors.push(`character ${record.gameId}: element "${record.element}"`)
    }
    if (!has([0, 6], record.maxConstellation)) {
      errors.push(`character ${record.gameId}: maxConstellation ${record.maxConstellation}`)
    }
    if (record.group === 'traveler' && record.costType !== 'traveler') {
      errors.push(`character ${record.gameId}: group traveler, но costType ${record.costType}`)
    }
    if (record.group === 'mannequin' && record.costType !== 'free_5') {
      errors.push(`character ${record.gameId}: group mannequin, но costType ${record.costType}`)
    }
  }
  checkCommon(characters, 'characters', CHARACTER_COSTS)
  checkCommon(weapons, 'weapons', WEAPON_COSTS)

  // Иконки: файл существует и не пустой (проверяем по полю icon, а не по догадке).
  for (const record of [...characters, ...weapons]) {
    const file = path.join(ROOT, 'public', record.icon)
    try {
      const stat = await fs.stat(file)
      if (stat.size < 200) errors.push(`${record.icon}: файл слишком мал`)
    } catch {
      errors.push(`${record.icon}: иконки нет`)
    }
  }

  // reviewed обязателен для всех 5★/4★ (3★ оружие можно не размечать — оно всегда free_any).
  for (const record of characters) {
    if (!isReviewed('characters', record.gameId)) {
      unmarked.push(`character ${record.gameId} ${record.name.ru} ${record.rarity}★ ${record.costType}`)
    }
  }
  for (const record of weapons) {
    if (record.rarity >= 4 && !isReviewed('weapons', record.gameId)) {
      unmarked.push(`weapon ${record.gameId} ${record.name.ru} ${record.rarity}★ ${record.costType}`)
    }
  }

  const counts = {
    characters: characters.length,
    weapons: weapons.length,
    characters5: characters.filter((c) => c.rarity === 5).length,
    characters4: characters.filter((c) => c.rarity === 4).length,
    weapons5: weapons.filter((w) => w.rarity === 5).length,
    weapons4: weapons.filter((w) => w.rarity === 4).length,
    weapons3: weapons.filter((w) => w.rarity === 3).length
  }

  return { errors, unmarked, counts }
}
