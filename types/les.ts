// types/les.ts — канон: assets/dev-steps/reference/data-model.md (§4.3).
// Меняется только вместе с каноном.

export type ElementType =
  | 'pyro'
  | 'hydro'
  | 'anemo'
  | 'electro'
  | 'dendro'
  | 'cryo'
  | 'geo'

export type WeaponType = 'sword' | 'claymore' | 'polearm' | 'bow' | 'catalyst'

export type CharacterCostType =
  | 'event_5' // ивентовая 5★
  | 'standard_5' // стандартная 5★
  | 'epic_4' // обычная 4★
  | 'free_4' // 10 бесплатных 4★
  | 'free_5' // бесплатные 5★: Элой, Манекены (м/ж) — копии 0
  | 'traveler' // ГГ

export type WeaponCostType =
  | 'event_5' // ивентовое 5★
  | 'standard_5' // стандартное 5★
  | 'paid_4' // 4★ из оружейного баннера / БП
  | 'free_any' // крафт, ивент, квест, стандарт, 3★

export interface Character {
  id: number // внутренний стабильный ID для кода (1..N)
  gameId: string // ID Yatta, например "10000002"
  name: { ru: string; en: string }
  rarity: 4 | 5
  element: ElementType | null // null у ГГ/Манекена
  weaponType: WeaponType
  costType: CharacterCostType
  releaseDate: string | null // ISO YYYY-MM-DD
  icon: string // /icons/characters/{gameId}.webp
  maxConstellation: 0 | 6 // Элой/ГГ/Манекены — 0
  group: 'traveler' | 'mannequin' | null
  source: 'yatta'
}

export interface Weapon {
  id: number
  gameId: string
  name: { ru: string; en: string }
  rarity: 3 | 4 | 5
  type: WeaponType
  costType: WeaponCostType
  releaseDate: string | null // пока null; можно заполнить в overrides.json
  icon: string // /icons/weapons/{gameId}.webp
  source: 'yatta'
}

export interface TeamSlot {
  charId: number | null
  constellation: number // 0..6
  level: 90 | 95 | 100
  weaponId: number | null
  refinement: 1 | 2 | 3 | 4 | 5
}

export interface Adjustment {
  quarters: number // −28..−1, где 4 = 1 очко
  reason: string // ≤ 32 символов
}

export interface Squad {
  id: string // nanoid/uuid, не в коде
  slots: [TeamSlot, TeamSlot, TeamSlot, TeamSlot]
  adjustments: Adjustment[]
}

/**
 * Содержимое отряда без `id` — ровно то, что переносится кодом отряда.
 * `id` присваивает `useSquads` при импорте кода (шаг 7), поэтому кодек (`utils/shareCode.ts`)
 * не выдумывает его сам. Канон: `reference/share-code.md` §6.3.
 */
export type SquadContent = Pick<Squad, 'slots' | 'adjustments'>
