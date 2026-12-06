// scripts/lib/canon.mjs — единый источник правил шага 3.
// Канон: assets/dev-steps/reference/data-model.md, reference/les-rules.md, step-03-data.md.
// Правки здесь = правки контракта: обнови и канон.

import fs from 'node:fs/promises'
import path from 'node:path'

export const ROOT = path.resolve(import.meta.dirname, '..', '..')
export const DATA = path.join(ROOT, 'data')
export const RAW = path.join(DATA, 'raw')
export const ICONS_RAW = path.join(RAW, 'icons')
export const ICONS_OUT = path.join(ROOT, 'public', 'icons')

export const GAME_VERSION = '7.2'
export const SNAPSHOT_DATE = '2026-12-06'
export const SNAPSHOT_TS = Math.floor(Date.parse(`${SNAPSHOT_DATE}T23:59:59Z`) / 1000)
export const SOURCE = 'Yatta'

/** Yatta element -> наш ElementType. null у ГГ/Манекенов. */
export const ELEMENTS = {
  Fire: 'pyro',
  Water: 'hydro',
  Wind: 'anemo',
  Electric: 'electro',
  Grass: 'dendro',
  Ice: 'cryo',
  Rock: 'geo',
  None: null,
  null: null
}

export const WEAPON_TYPES = {
  WEAPON_SWORD_ONE_HAND: 'sword',
  WEAPON_CLAYMORE: 'claymore',
  WEAPON_POLE: 'polearm',
  WEAPON_BOW: 'bow',
  WEAPON_CATALYST: 'catalyst'
}

export const ELEMENT_TYPES = ['pyro', 'hydro', 'anemo', 'electro', 'dendro', 'cryo', 'geo']
export const WEAPON_TYPE_LIST = ['sword', 'claymore', 'polearm', 'bow', 'catalyst']
export const CHARACTER_COSTS = ['event_5', 'standard_5', 'epic_4', 'free_4', 'free_5', 'traveler']
export const WEAPON_COSTS = ['event_5', 'standard_5', 'paid_4', 'free_any']

// --- Подтверждённые списки (step-00-decisions.md, решения 1-4). Матчим по EN route. ---
export const STANDARD_5_CHARACTERS = [
  'Diluc',
  'Jean',
  'Qiqi',
  'Mona',
  'Keqing',
  'Tighnari',
  'Dehya',
  'Yumemizuki Mizuki'
]

export const FREE_4_CHARACTERS = [
  'Fischl',
  'Xiangling',
  'Beidou',
  'Noelle',
  'Ningguang',
  'Xingqiu',
  'Razor',
  'Bennett',
  'Barbara',
  'Sucrose'
]

export const STANDARD_5_WEAPONS = [
  'Aquila Favonia',
  'Skyward Blade',
  'Skyward Pride',
  'Skyward Spine',
  'Skyward Harp',
  'Skyward Atlas',
  'Lost Prayer to the Sacred Winds',
  "Amos' Bow",
  "Wolf's Gravestone",
  'Primordial Jade Winged-Spear'
]

export const TRAVELER_IDS = ['traveler-male', 'traveler-female']
export const MANNEQUIN_IDS = ['10000117', '10000118']

// --- Пути данных ---
export const FILES = {
  avatarsRaw: path.join(RAW, 'yatta-avatars.json'),
  weaponsRaw: path.join(RAW, 'yatta-weapons.json'),
  normalized: path.join(RAW, 'normalized.json'),
  overrides: path.join(DATA, 'overrides.json'),
  idMap: path.join(DATA, 'id-map.json'),
  characters: path.join(DATA, 'characters.json'),
  weapons: path.join(DATA, 'weapons.json'),
  version: path.join(DATA, 'version.json'),
  reviewDir: path.join(DATA, 'review')
}

// --- Ввод-вывод ---

export async function readJson(file, fallback) {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8'))
  } catch (error) {
    if (error.code === 'ENOENT' && fallback !== undefined) return fallback
    throw error
  }
}

/** Пишем через временный файл: убитый процесс не оставит полусломанный JSON. */
export async function writeJson(file, value) {
  await fs.mkdir(path.dirname(file), { recursive: true })
  const tmp = `${file}.tmp`
  await fs.writeFile(tmp, `${JSON.stringify(value, null, 2)}\n`, 'utf8')
  await fs.rename(tmp, file)
}

export async function pathExists(file) {
  try {
    await fs.access(file)
    return true
  } catch {
    return false
  }
}

export const iconPath = (kind, gameId) => `/icons/${kind}/${gameId}.webp`
export const note = (message) => process.stdout.write(`${message}\n`)
export const fail = (message) => {
  process.stderr.write(`${message}\n`)
  process.exitCode = 1
}
