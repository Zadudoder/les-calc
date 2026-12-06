/**
 * tests/unit/catalog.spec.ts — фильтры и порядок каталога (шаг 5, §3.6.3).
 *
 * Проверяем чистые правила из `utils/catalog.ts`: порядок карточек, поиск по RU/EN,
 * направление порядка по дате и особый случай «Все элементы» (ГГ и Манекены без стихии).
 */

import { describe, expect, it } from 'vitest'
import type { Character, Weapon } from '~/types/les'
import { ELEMENT_TYPES } from '~/utils/constants'
import {
  filterCharacters,
  filterWeapons,
  isAllElements,
  matchesSearch,
  sortCharacters,
  sortWeapons,
  type CatalogFilters
} from '~/utils/catalog'

interface CharacterInit {
  id: number
  ru: string
  en: string
  rarity?: 4 | 5
  element?: Character['element']
  weaponType?: Character['weaponType']
  releaseDate?: string | null
}

function character(init: CharacterInit): Character {
  return {
    id: init.id,
    gameId: String(init.id),
    name: { ru: init.ru, en: init.en },
    rarity: init.rarity ?? 5,
    element: init.element === undefined ? 'pyro' : init.element,
    weaponType: init.weaponType ?? 'sword',
    costType: 'event_5',
    releaseDate: init.releaseDate === undefined ? '2024-01-01' : init.releaseDate,
    icon: `/icons/characters/${init.id}.webp`,
    maxConstellation: 6,
    group: null,
    source: 'yatta'
  }
}

interface WeaponInit {
  id: number
  ru: string
  en: string
  rarity?: 3 | 4 | 5
  type?: Weapon['type']
}

function weapon(init: WeaponInit): Weapon {
  return {
    id: init.id,
    gameId: String(init.id),
    name: { ru: init.ru, en: init.en },
    rarity: init.rarity ?? 4,
    type: init.type ?? 'sword',
    costType: 'free_any',
    releaseDate: null,
    icon: `/icons/weapons/${init.id}.webp`,
    source: 'yatta'
  }
}

const ALL_ELEMENTS = [...ELEMENT_TYPES]

const filters = (patch: Partial<CatalogFilters> = {}): CatalogFilters => ({
  rarity: [4, 5],
  elements: ALL_ELEMENTS,
  dateOrder: 'newest',
  search: '',
  ...patch
})

describe('порядок каталога (§3.6.3)', () => {
  it('персонажи: новые сверху, затем по имени RU', () => {
    const list = [
      character({ id: 1, ru: 'Старый', en: 'Old', releaseDate: '2020-01-01' }),
      character({ id: 2, ru: 'Новый', en: 'New', releaseDate: '2025-01-01' }),
      character({ id: 3, ru: 'Яблоко', en: 'Apple', releaseDate: '2024-01-01' }),
      character({ id: 4, ru: 'Абрикос', en: 'Apricot', releaseDate: '2024-01-01' })
    ]

    expect(sortCharacters(list).map((item) => item.id)).toEqual([2, 4, 3, 1])
  })

  it('персонажи без даты уходят в конец', () => {
    const traveler = character({ id: 1, ru: 'Путешественник', en: 'Traveler', releaseDate: null })
    const mannequin = character({ id: 2, ru: 'Манекен', en: 'Mannequin', releaseDate: null })
    const recent = character({ id: 3, ru: 'Мавуика', en: 'Mavuika', releaseDate: '2025-01-01' })

    expect(sortCharacters([traveler, recent, mannequin]).map((item) => item.id)).toEqual([3, 2, 1])
    expect(sortCharacters([traveler, recent, mannequin], 'oldest').map((item) => item.id)).toEqual([3, 2, 1])
  })

  it('переключатель «сначала старые» разворачивает даты, имя RU остаётся вторым ключом', () => {
    const list = [
      character({ id: 1, ru: 'Старый', en: 'Old', releaseDate: '2020-01-01' }),
      character({ id: 2, ru: 'Новый', en: 'New', releaseDate: '2025-01-01' }),
      character({ id: 3, ru: 'Яблоко', en: 'Apple', releaseDate: '2024-01-01' }),
      character({ id: 4, ru: 'Абрикос', en: 'Apricot', releaseDate: '2024-01-01' })
    ]

    expect(sortCharacters(list, 'oldest').map((item) => item.id)).toEqual([1, 4, 3, 2])
  })

  it('оружие: редкость 5 → 3, затем имя RU', () => {
    const list = [
      weapon({ id: 1, ru: 'Три', en: 'Three', rarity: 3 }),
      weapon({ id: 2, ru: 'Пять', en: 'Five', rarity: 5 }),
      weapon({ id: 3, ru: 'Б', en: 'Bee', rarity: 4 }),
      weapon({ id: 4, ru: 'А', en: 'Ay', rarity: 4 })
    ]

    expect(sortWeapons(list).map((item) => item.id)).toEqual([2, 4, 3, 1])
  })
})

describe('поиск по имени', () => {
  const name = { ru: 'Чунь Юнь', en: 'Chongyun' }

  it('ищет по RU и EN без регистра', () => {
    expect(matchesSearch(name, 'чунь')).toBe(true)
    expect(matchesSearch(name, 'CHONG')).toBe(true)
  })

  it('обрезает пробелы и пустой запрос пропускает всё', () => {
    expect(matchesSearch(name, '  юнь  ')).toBe(true)
    expect(matchesSearch(name, '   ')).toBe(true)
    expect(matchesSearch(name, 'клей')).toBe(false)
  })
})

describe('фильтры персонажей', () => {
  const mavuika = character({ id: 1, ru: 'Мавуика', en: 'Mavuika', rarity: 5, element: 'pyro' })
  const chongyun = character({ id: 2, ru: 'Чунь Юнь', en: 'Chongyun', rarity: 4, element: 'cryo' })
  const traveler = character({ id: 3, ru: 'Путешественник', en: 'Traveler', rarity: 5, element: null })
  const list = [mavuika, chongyun, traveler]

  it('редкость и стихия фильтруют вместе', () => {
    const result = filterCharacters(list, filters({ rarity: [4], elements: ['cryo'] }))
    expect(result.map((item) => item.id)).toEqual([2])
  })

  it('персонаж без стихии виден только при «Все элементы»', () => {
    expect(filterCharacters(list, filters()).map((item) => item.id)).toContain(3)
    expect(filterCharacters(list, filters({ elements: ['pyro'] })).map((item) => item.id)).not.toContain(3)
  })

  it('оружие, выбранное раньше персонажа, фильтрует персонажей по типу', () => {
    const result = filterCharacters(list, filters(), 'claymore')
    expect(result).toEqual([])
  })

  it('порядок по дате складывается с поиском и остальными условиями', () => {
    const dated = [
      character({ id: 10, ru: 'Первый', en: 'First', releaseDate: '2023-01-01' }),
      character({ id: 11, ru: 'Второй', en: 'Second', releaseDate: '2025-01-01' })
    ]

    expect(filterCharacters(dated, filters({ search: 'втор' })).map((item) => item.id)).toEqual([11])
    expect(filterCharacters(dated, filters({ search: 'пер' })).map((item) => item.id)).toEqual([10])

    const both = [dated[0], dated[1], character({ id: 12, ru: 'Третий', en: 'Third', releaseDate: '2024-01-01' })]
    expect(filterCharacters(both, filters({ dateOrder: 'oldest' })).map((item) => item.id)).toEqual([10, 12, 11])
  })
})

describe('фильтры оружия', () => {
  const sword = weapon({ id: 1, ru: 'Меч', en: 'Sword', rarity: 4, type: 'sword' })
  const bow = weapon({ id: 2, ru: 'Лук', en: 'Bow', rarity: 5, type: 'bow' })
  const threeStar = weapon({ id: 3, ru: 'Трёхзвёздный', en: 'Three star', rarity: 3, type: 'sword' })
  const list = [sword, bow, threeStar]

  it('3★ по умолчанию не показывается', () => {
    expect(filterWeapons(list, filters()).map((item) => item.id)).toEqual([2, 1])
  })

  it('3★ включается фильтром редкости', () => {
    expect(filterWeapons(list, filters({ rarity: [3] })).map((item) => item.id)).toEqual([3])
  })

  it('тип оружия персонажа ограничивает список', () => {
    expect(filterWeapons(list, filters({ rarity: [3, 4, 5] }), 'sword').map((item) => item.id)).toEqual([1, 3])
  })
})

describe('«Все элементы»', () => {
  it('это ровно семь стихий', () => {
    expect(isAllElements(ALL_ELEMENTS)).toBe(true)
    expect(isAllElements(ALL_ELEMENTS.slice(0, 6))).toBe(false)
  })
})
