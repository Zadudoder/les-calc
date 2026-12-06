/**
 * utils/catalog.ts — фильтры и порядок каталога (шаг 5).
 *
 * Канон: assets/dev-steps/step-05-calculator-read.md §3.6.3:
 *  - персонажи — по дате релиза (по умолчанию новые сверху, переключается на старые),
 *    затем по имени RU;
 *  - оружие — по редкости (5→3), затем по имени RU;
 *  - поиск по RU/EN имени, без регистра, с trim;
 *  - «Все элементы» включает персонажей без элемента (ГГ, Манекены).
 *
 * Модуль чистый: ни Vue, ни Nuxt, ни DOM. Поэтому его легко покрыть тестами
 * (`tests/unit/catalog.spec.ts`) и переиспользовать в `useCatalog`.
 */

import type { Character, ElementType, Weapon, WeaponType } from '~/types/les'
import { ELEMENT_TYPES } from './constants'

/** Порядок персонажей по дате выхода: сначала новые (по умолчанию) или сначала старые. */
export type DateOrder = 'newest' | 'oldest'

/** Состояние фильтров панели. Пустой поиск = «не фильтровать». */
export interface CatalogFilters {
  /** Включённые редкости: 3, 4, 5. */
  readonly rarity: readonly number[]
  /** Включённые элементы. Все семь = «Все элементы». */
  readonly elements: readonly ElementType[]
  /** Направление порядка по дате релиза. На оружие не влияет: у него дат нет. */
  readonly dateOrder: DateOrder
  /** Строка поиска как её ввёл пользователь (trim делаем внутри). */
  readonly search: string
}

/** Поиск без регистра и лишних пробелов по обоим именам. */
export function matchesSearch(name: { ru: string; en: string }, search: string): boolean {
  const query = search.trim().toLowerCase()
  if (query === '') return true
  return name.ru.toLowerCase().includes(query) || name.en.toLowerCase().includes(query)
}

/**
 * «Все элементы» = включены все семь. Только тогда видны персонажи без элемента.
 */
export function isAllElements(elements: readonly ElementType[]): boolean {
  return elements.length === ELEMENT_TYPES.length
}

/** Имя для сортировки по умолчанию: RU-имя, затем EN как стабильный второй ключ. */
function compareNames(a: { ru: string; en: string }, b: { ru: string; en: string }): number {
  return a.ru.localeCompare(b.ru, 'ru') || a.en.localeCompare(b.en, 'en')
}

/**
 * Порядок персонажей по `releaseDate`, затем по имени RU. `newest` — новые сверху
 * (по умолчанию), `oldest` — старые сверху. Персонажи без даты (ГГ, Манекены) в обоих
 * порядках уходят в конец: у них нет «новизны», и приклеивать их к началу странно.
 */
export function sortCharacters(list: readonly Character[], order: DateOrder = 'newest'): Character[] {
  return [...list].sort((a, b) => {
    if (a.releaseDate !== b.releaseDate) {
      if (a.releaseDate === null) return 1
      if (b.releaseDate === null) return -1
      return order === 'newest'
        ? b.releaseDate.localeCompare(a.releaseDate)
        : a.releaseDate.localeCompare(b.releaseDate)
    }
    return compareNames(a.name, b.name)
  })
}

/** Порядок оружия: редкость 5 → 3, затем имя RU. */
export function sortWeapons(list: readonly Weapon[]): Weapon[] {
  return [...list].sort((a, b) => b.rarity - a.rarity || compareNames(a.name, b.name))
}

/**
 * Персонажи под фильтры. `weaponType` — тип оружия, уже выбранного в целевом слоте
 * (оружие можно выбрать раньше персонажа, §3.6.3); `null` — не ограничивать.
 */
export function filterCharacters(
  list: readonly Character[],
  filters: CatalogFilters,
  weaponType: WeaponType | null = null
): Character[] {
  const allElements = isAllElements(filters.elements)

  const filtered = list.filter((character) => {
    if (!filters.rarity.includes(character.rarity)) return false
    if (weaponType !== null && character.weaponType !== weaponType) return false
    if (!allElements) {
      if (character.element === null) return false
      if (!filters.elements.includes(character.element)) return false
    }
    return matchesSearch(character.name, filters.search)
  })

  return sortCharacters(filtered, filters.dateOrder)
}

/**
 * Оружие под фильтры. `weaponType` — тип оружия персонажа в целевом слоте;
 * `null` — все типы (персонаж ещё не выбран).
 */
export function filterWeapons(
  list: readonly Weapon[],
  filters: CatalogFilters,
  weaponType: WeaponType | null = null
): Weapon[] {
  const filtered = list.filter((weapon) => {
    if (!filters.rarity.includes(weapon.rarity)) return false
    if (weaponType !== null && weapon.type !== weaponType) return false
    return matchesSearch(weapon.name, filters.search)
  })

  return sortWeapons(filtered)
}
