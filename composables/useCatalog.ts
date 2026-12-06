/**
 * composables/useCatalog.ts — фильтры и содержимое каталога (шаг 5).
 *
 * Канон: step-05-calculator-read.md §3.6.3 и §7.4. Фильтры живут в `useState`,
 * поэтому панель и сетка видят одно состояние, а не каждый своё.
 *
 * Что здесь важно:
 *  - режим каталога берётся из `useTarget()`: он всегда следует за целью;
 *  - фильтр по типу оружия зависит от цели: выбран персонаж — оружие только его типа;
 *    оружие выбрано раньше персонажа — персонажи только под это оружие (§3.6.3);
 *  - порядок персонажей по дате выхода (сначала новые / старые) — не фильтр,
 *    поэтому в сброс фильтров не входит;
 *  - поиск дебаунсится на 150 мс, но поле ввода остаётся мгновенным.
 */

import { refDebounced } from '@vueuse/core'
import { computed } from 'vue'
import type { Character, ElementType, Squad, TeamSlot, Weapon, WeaponType } from '~/types/les'
import { ELEMENT_TYPES } from '~/utils/constants'
import { filterCharacters, filterWeapons, isAllElements, type CatalogFilters, type DateOrder } from '~/utils/catalog'
import { useData } from './useData'
import { useLocale } from './useLocale'
import { useSquads } from './useSquads'
import { useTarget } from './useTarget'

const RARITY_KEY = 'les:catalog:rarity'
const ELEMENTS_KEY = 'les:catalog:elements'
const DATE_ORDER_KEY = 'les:catalog:dateOrder'
const SEARCH_KEY = 'les:catalog:search'
const COLLAPSED_KEY = 'les:filters-collapsed'

/** Редкости по умолчанию: 4★ и 5★. 3★ — только в режиме оружия и по умолчанию выключена. */
const DEFAULT_RARITY = [4, 5]

/** Чтение настройки «каталог свёрнут». localStorage может быть недоступен — тогда false. */
function readCollapsed(): boolean {
  if (!import.meta.client) return false
  try {
    return window.localStorage.getItem(COLLAPSED_KEY) === 'true'
  } catch {
    return false
  }
}

export function useCatalog() {
  const { characters, weapons, characterIndex, weaponIndex } = useData()
  const { squads } = useSquads()
  const { target, mode } = useTarget()
  // Текст цели («Отряд №1 · Слот 2 · Оружие») собирается здесь, потому что его
  // показывают два места: липкая строка сетки и заголовок панели на мобилке (§3.7).
  const { t } = useLocale()

  // --- Состояние фильтров ---
  const rarity = useState<number[]>(RARITY_KEY, () => [...DEFAULT_RARITY])
  const elements = useState<ElementType[]>(ELEMENTS_KEY, () => [...ELEMENT_TYPES])
  const dateOrder = useState<DateOrder>(DATE_ORDER_KEY, () => 'newest')
  const searchInput = useState<string>(SEARCH_KEY, () => '')
  /** Свёрнута ли вся плашка каталога (фильтры + сетка). Живёт здесь, чтобы её видели
   *  `FilterPanel`, `CatalogGrid` и `MemberCard` (клик по слоту разворачивает каталог). */
  const collapsed = useState<boolean>('les:catalog:collapsed', readCollapsed)

  // Поле ввода обновляется сразу, а фильтр — через 150 мс: иначе каждый символ
  // пересобирает 369 карточек и сетка дёргается.
  const search = refDebounced(searchInput, 150)

  const filters = computed<CatalogFilters>(() => ({
    rarity: rarity.value,
    elements: elements.value,
    dateOrder: dateOrder.value,
    search: search.value
  }))

  // --- Контекст цели: слот, к которому применяется выбор ---
  const targetSquad = computed<Squad | null>(() => {
    const current = target.value
    if (current === null) return null
    return squads.value.find((squad) => squad.id === current.squadId) ?? null
  })

  const targetSlot = computed<TeamSlot | null>(() => {
    const current = target.value
    if (current === null || targetSquad.value === null) return null
    return targetSquad.value.slots[current.slotIndex] ?? null
  })

  const targetCharacter = computed<Character | null>(() => {
    const id = targetSlot.value?.charId
    return id == null ? null : characterIndex.get(id) ?? null
  })

  const targetWeapon = computed<Weapon | null>(() => {
    const id = targetSlot.value?.weaponId
    return id == null ? null : weaponIndex.get(id) ?? null
  })

  /** Номер отряда цели — как в шапке карточки: «Отряд №1». Нет цели → 0. */
  const targetSquadNumber = computed(() => {
    const squad = targetSquad.value
    if (squad === null) return 0
    return squads.value.findIndex((item) => item.id === squad.id) + 1
  })

  /**
   * Подпись цели: «Отряд №1 · Слот 2 · Оружие» (§3.7).
   * Пустая строка — цели нет; в панели тогда показывается заголовок «Фильтры».
   */
  const targetLabel = computed(() => {
    const current = target.value
    if (current === null) return ''
    const field = current.field === 'character' ? t('catalog.character') : t('catalog.weapon')
    return `${t('squad.title', { n: targetSquadNumber.value })} · ${t('slot.slotN', { n: current.slotIndex + 1 })} · ${field}`
  })

  /**
   * Персонажи под тип уже выбранного оружия — только когда оружие выбрано раньше
   * персонажа. Если персонаж в слоте уже есть, менять его можно на любой (оружие
   * сбросится с тостом — это `MemberCard`).
   */
  const characterTypeFilter = computed<WeaponType | null>(() => {
    if (mode.value !== 'character') return null
    const slot = targetSlot.value
    if (slot === null || slot.charId !== null) return null
    return targetWeapon.value?.type ?? null
  })

  /** Оружие под тип персонажа в целевом слоте. */
  const weaponTypeFilter = computed<WeaponType | null>(() => {
    if (mode.value !== 'weapon') return null
    return targetCharacter.value?.weaponType ?? null
  })

  const filteredCharacters = computed<Character[]>(() =>
    filterCharacters(characters, filters.value, characterTypeFilter.value)
  )
  const filteredWeapons = computed<Weapon[]>(() => filterWeapons(weapons, filters.value, weaponTypeFilter.value))

  /** Сколько карточек нашлось в каждом режиме — для счётчика и пустого состояния. */
  const counts = computed(() => ({
    characters: filteredCharacters.value.length,
    weapons: filteredWeapons.value.length
  }))

  /** Счётчик «Найдено: N» показывает только текущий режим. */
  const foundCount = computed(() => (mode.value === 'character' ? counts.value.characters : counts.value.weapons))

  const hasActiveFilters = computed(
    () =>
      rarity.value.length !== DEFAULT_RARITY.length ||
      rarity.value.some((value) => !DEFAULT_RARITY.includes(value)) ||
      !isAllElements(elements.value) ||
      searchInput.value.trim() !== ''
  )

  // --- Действия фильтров ---

  function toggleRarity(value: number): void {
    rarity.value = rarity.value.includes(value)
      ? rarity.value.filter((item) => item !== value)
      : [...rarity.value, value].sort((a, b) => a - b)
  }

  function toggleElement(element: ElementType): void {
    elements.value = elements.value.includes(element)
      ? elements.value.filter((item) => item !== element)
      : [...elements.value, element]
  }

  /** «Все элементы»: включить все / снять все. */
  function toggleAllElements(): void {
    elements.value = isAllElements(elements.value) ? [] : [...ELEMENT_TYPES]
  }

  function setSearch(value: string): void {
    searchInput.value = value
  }

  /** Переключатель «сначала новые ↔ сначала старые»: сортировка, а не фильтр. */
  function toggleDateOrder(): void {
    dateOrder.value = dateOrder.value === 'newest' ? 'oldest' : 'newest'
  }

  /** Запомнить свёрнутость каталога. Если localStorage недоступен, состояние живёт до перезагрузки. */
  function setCollapsed(value: boolean): void {
    collapsed.value = value
    if (!import.meta.client) return
    try {
      window.localStorage.setItem(COLLAPSED_KEY, String(value))
    } catch {
      // Приватный режим или переполненное хранилище: UI продолжает работать без запоминания.
    }
  }

  /** Глаз в шапке: свернуть ↔ развернуть. */
  function toggleCollapsed(): void {
    setCollapsed(!collapsed.value)
  }

  /** Клик по слоту отряда: каталог должен быть виден, иначе выбирать некуда. */
  function expandCatalog(): void {
    if (collapsed.value) setCollapsed(false)
  }

  function resetFilters(): void {
    rarity.value = [...DEFAULT_RARITY]
    elements.value = [...ELEMENT_TYPES]
    searchInput.value = ''
  }

  // Смена режима не трогает порядок даты: на оружие он не применяется (`filterWeapons`
  // его не читает), поэтому переключение туда и обратно ничего не теряет.

  return {
    mode,
    target,
    rarity,
    elements,
    dateOrder,
    collapsed,
    searchInput,
    search,
    filters,
    targetSquad,
    targetSlot,
    targetCharacter,
    targetWeapon,
    targetSquadNumber,
    targetLabel,
    filteredCharacters,
    filteredWeapons,
    counts,
    foundCount,
    hasActiveFilters,
    toggleRarity,
    toggleElement,
    toggleAllElements,
    setSearch,
    toggleDateOrder,
    setCollapsed,
    toggleCollapsed,
    expandCatalog,
    resetFilters
  }
}
