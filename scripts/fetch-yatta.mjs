// scripts/fetch-yatta.mjs — pnpm data:fetch
// Снимает каталог Yatta 7.2 (персонажи + оружие), нормализует и складывает в data/raw/.
// Иконки НЕ скачивает, если они уже лежат в data/raw/icons/ (их готовит владелец),
// иначе докачивает недостающие по шаблону Project Amber.

import fs from 'node:fs/promises'
import path from 'node:path'
import {
  ELEMENTS,
  FILES,
  GAME_VERSION,
  ICONS_RAW,
  SNAPSHOT_DATE,
  SNAPSHOT_TS,
  SOURCE,
  WEAPON_TYPES,
  fail,
  note,
  pathExists,
  readJson,
  writeJson
} from './lib/canon.mjs'

const UA = 'LES-Calc/0.1 (data snapshot script; +https://les.zadudoder.ru)'
const ENDPOINTS = {
  avatars: 'https://gi.yatta.moe/api/v2/ru/avatar',
  weapons: 'https://gi.yatta.moe/api/v2/ru/weapon'
}

const TRAVELER_KEYS = { male: '10000005', female: '10000007' }

async function getJson(url, attempt = 1) {
  try {
    const response = await fetch(url, {
      headers: { 'User-Agent': UA, Accept: 'application/json' },
      signal: AbortSignal.timeout(60_000)
    })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return await response.json()
  } catch (error) {
    if (attempt >= 3) throw new Error(`${url}: ${error.message}`)
    note(`  повтор ${attempt + 1}/3 (${error.message})`)
    await new Promise((resolve) => setTimeout(resolve, 1500 * attempt))
    return getJson(url, attempt + 1)
  }
}

const isoDate = (unix) => (unix ? new Date(unix * 1000).toISOString().slice(0, 10) : null)
const isTravelerKey = (key) => key.startsWith(`${TRAVELER_KEYS.male}-`) || key.startsWith(`${TRAVELER_KEYS.female}-`)

function normalizeCharacters(payload) {
  const items = payload.data.items
  const travelers = { male: [], female: [] }
  const characters = []
  const skippedFuture = []

  for (const [key, item] of Object.entries(items)) {
    if (isTravelerKey(key)) {
      travelers[key.startsWith(TRAVELER_KEYS.male) ? 'male' : 'female'].push(item)
      continue
    }
    if (item.release && item.release > SNAPSHOT_TS) {
      skippedFuture.push(`${item.id} ${item.name} (${isoDate(item.release)})`)
      continue
    }
    characters.push({
      gameId: String(item.id),
      yattaId: item.id,
      nameRu: item.name,
      nameEn: item.route ?? item.name,
      rarity: item.rank,
      element: ELEMENTS[item.element] ?? null,
      weaponType: WEAPON_TYPES[item.weaponType],
      icon: item.icon,
      releaseDate: isoDate(item.release),
      group: null
    })
  }

  for (const [side, list] of Object.entries(travelers)) {
    if (!list.length) continue
    const earliest = Math.min(...list.map((item) => item.release || SNAPSHOT_TS))
    characters.push({
      gameId: `traveler-${side}`,
      yattaId: Number(TRAVELER_KEYS[side]),
      nameRu: side === 'male' ? 'Путешественник' : 'Путешественница',
      nameEn: 'Traveler',
      rarity: 5,
      element: null,
      weaponType: WEAPON_TYPES[list[0].weaponType] ?? 'sword',
      icon: list[0].icon,
      releaseDate: isoDate(earliest),
      group: 'traveler',
      variants: list.map((item) => `${item.id} (${ELEMENTS[item.element]})`)
    })
  }

  for (const record of characters) {
    if (record.gameId === '10000117' || record.gameId === '10000118') {
      record.group = 'mannequin'
      record.nameEn = record.gameId === '10000117' ? 'Mannequin (M)' : 'Mannequin (F)'
    }
  }

  characters.sort((a, b) => (a.releaseDate ?? '').localeCompare(b.releaseDate ?? ''))
  return { characters, skippedFuture }
}

function normalizeWeapons(payload) {
  const weapons = []
  const skipped = { lowRank: 0, skins: 0 }

  for (const item of Object.values(payload.data.items)) {
    if (item.rank < 3) {
      skipped.lowRank += 1
      continue
    }
    if (item.isWeaponSkin) {
      skipped.skins += 1
      continue
    }
    weapons.push({
      gameId: String(item.id),
      yattaId: item.id,
      nameRu: item.name,
      nameEn: item.route ?? item.name,
      rarity: item.rank,
      weaponType: WEAPON_TYPES[item.type],
      icon: item.icon,
      releaseDate: null
    })
  }

  weapons.sort((a, b) => a.id - b.id)
  return { weapons, skipped }
}

async function ensureIcons(normalized) {
  await fs.mkdir(path.join(ICONS_RAW, 'characters'), { recursive: true })
  await fs.mkdir(path.join(ICONS_RAW, 'weapons'), { recursive: true })
  const existing = []
  for (const kind of ['characters', 'weapons']) {
    try {
      const files = await fs.readdir(path.join(ICONS_RAW, kind))
      if (files.length) existing.push(`${kind}: ${files.length}`)
    } catch {}
  }
  note(`  raw-иконки на месте: ${existing.length ? existing.join(', ') : 'нет'} — докачиваем только недостающие`)

  let downloaded = 0
  let failed = 0
  for (const [kind, list] of [
    ['characters', normalized.characters],
    ['weapons', normalized.weapons]
  ]) {
    const present = new Set(
      (await fs.readdir(path.join(ICONS_RAW, kind)).catch(() => [])).map((file) => file.replace(/\.[^.]+$/, ''))
    )
    for (const record of list) {
      if (present.has(record.icon) || present.has(record.gameId)) continue
      const target = path.join(ICONS_RAW, kind, `${record.icon}.png`)
      if (await pathExists(target)) continue
      const response = await fetch(`https://api.ambr.top/assets/UI/${record.icon}.png`, {
        headers: { 'User-Agent': UA },
        signal: AbortSignal.timeout(30_000)
      })
      if (!response.ok) {
        note(`  ! ${record.icon}: HTTP ${response.status}`)
        failed += 1
        continue
      }
      await fs.writeFile(target, Buffer.from(await response.arrayBuffer()))
      downloaded += 1
      await new Promise((resolve) => setTimeout(resolve, 120))
    }
  }
  return { downloaded, failed }
}

async function main() {
  note('1/4 персонажи…')
  const avatars = await getJson(ENDPOINTS.avatars)
  note('2/4 оружие…')
  const weaponsPayload = await getJson(ENDPOINTS.weapons)

  await writeJson(FILES.avatarsRaw, avatars)
  await writeJson(FILES.weaponsRaw, weaponsPayload)
  note(`  снимок API: ${Object.keys(avatars.data.items).length} персонажей, ${Object.keys(weaponsPayload.data.items).length} оружий`)

  const { characters, skippedFuture } = normalizeCharacters(avatars)
  const { weapons, skipped } = normalizeWeapons(weaponsPayload)
  if (skippedFuture.length) note(`  отфильтровано будущих: ${skippedFuture.join('; ')}`)
  note(`  отфильтровано оружия: ${skipped.lowRank} (1-2★), ${skipped.skins} (скины)`)

  const duplicates = (list) => {
    const seen = new Set()
    return list.filter((record) => (seen.has(record.gameId) ? true : (seen.add(record.gameId), false)))
  }
  const dupes = [...duplicates(characters), ...duplicates(weapons)]
  if (dupes.length) {
    fail(`Дубли gameId после нормализации: ${dupes.map((r) => r.gameId).join(', ')}`)
    return
  }

  const normalized = {
    gameVersion: GAME_VERSION,
    snapshotDate: SNAPSHOT_DATE,
    source: SOURCE,
    characters,
    weapons
  }

  note('3/4 иконки…')
  const icons = await ensureIcons(normalized)
  if (icons.downloaded) note(`  скачано: ${icons.downloaded}`)
  if (icons.failed) note(`  не скачалось: ${icons.failed} (проверь имена в data/raw/icons или сеть)`)

  note('4/4 запись…')
  const previous = await readJson(FILES.normalized, null)
  await writeJson(FILES.normalized, normalized)
  note(
    `готово: ${characters.length} персонажей, ${weapons.length} оружий → ${path.relative(process.cwd(), FILES.normalized)}`
  )
  if (previous && previous.snapshotDate !== normalized.snapshotDate) {
    note(`  версия снимка: ${previous.snapshotDate} → ${normalized.snapshotDate}`)
  }
}

main().catch((error) => {
  fail(`data:fetch упал: ${error.stack || error.message}`)
})
