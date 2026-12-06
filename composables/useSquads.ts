/**
 * composables/useSquads.ts — отряды, их действия и сохранение (шаги 5–6).
 *
 * Канон: step-05-calculator-read.md §7.4, step-06-squad-actions.md §3.6.4, §3.6.9, §7.8.
 *
 * Здесь состояние и мутации: добавление, правка слота, строки «Учесть», дублирование,
 * очистка, удаление, чтение и запись в localStorage. Разбор сохранения — в `utils/storage.ts`.
 *
 * Номера отрядов («Отряд №1») не хранятся: они считаются по индексу в списке,
 * иначе после удаления пришлось бы переписывать весь массив.
 *
 * Запись отложенная (300 мс, §7.8): `save()` только перезапускает таймер, `flush()`
 * пишет сразу. `flush()` вызывается при уходе со страницы, иначе последняя правка
 * терялась бы вместе с отложенным таймером.
 */

import { computed, watch, type WatchStopHandle } from 'vue'
import type { Adjustment, Squad, SquadContent, TeamSlot } from '~/types/les'
import {
  DEFAULT_ADJUSTMENT_QUARTERS,
  MAX_ADJUSTMENTS,
  MAX_SQUADS,
  STORAGE_SAVE_DEBOUNCE_MS
} from '~/utils/constants'
import { parseStoredSquads, SQUADS_BACKUP_PREFIX, SQUADS_STORAGE_KEY, serializeSquads } from '~/utils/storage'
import { useData } from './useData'
import { useToast } from './useToast'

/** Ключ состояния Nuxt: один и тот же массив видят все компоненты страницы. */
const SQUADS_KEY = 'les:squads'

/** Признак «сохранение уже прочитано». Живёт в состоянии, чтобы пережить возврат на страницу. */
const LOADED_KEY = 'les:squads:loaded'

/** Таймер отложенной записи один на приложение: писатель в localStorage тоже один. */
let saveTimer: ReturnType<typeof setTimeout> | null = null

/** После первой ошибки хранилища записи больше не пробуем: работаем в памяти (§7.8). */
let storageUnavailable = false

/** Предупреждение о недоступном хранилище показываем один раз за сессию. */
let warnedUnavailable = false

/** Пустой слот: без персонажа и оружия, созвездие C0, уровень 90, пробуждение R1. */
export function createSlot(): TeamSlot {
  return { charId: null, constellation: 0, level: 90, weaponId: null, refinement: 1 }
}

/** Уникальный id отряда. В код отряда не попадает (там только содержимое). */
function createSquadId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `squad-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

/** Пустой отряд из четырёх слотов. */
export function createSquad(): Squad {
  return {
    id: createSquadId(),
    slots: [createSlot(), createSlot(), createSlot(), createSlot()],
    adjustments: []
  }
}

/** Точная копия содержимого отряда с новым id — для «Дублировать» (§3.6.9). */
function copySquad(source: Squad): Squad {
  return {
    id: createSquadId(),
    slots: source.slots.map((slot) => ({ ...slot })) as Squad['slots'],
    adjustments: source.adjustments.map((adjustment) => ({ ...adjustment }))
  }
}

/**
 * Состояние отрядов. `useState` — состояние на приложение, а не на компонент:
 * каталог, список и шапка читают один и тот же массив.
 */
export function useSquads() {
  const { characterIndex, weaponIndex } = useData()
  const { push } = useToast()
  const { t } = useLocale()

  const squads = useState<Squad[]>(SQUADS_KEY, () => [createSquad()])
  const loaded = useState<boolean>(LOADED_KEY, () => false)

  const canAdd = computed(() => squads.value.length < MAX_SQUADS)

  function findSquad(squadId: string): Squad | null {
    return squads.value.find((squad) => squad.id === squadId) ?? null
  }

  /** Добавить отряд. `null` — достигнут лимит 10. */
  function add(): Squad | null {
    if (squads.value.length >= MAX_SQUADS) return null
    const squad = createSquad()
    squads.value.push(squad)
    return squad
  }

  /**
   * Добавить отряд из готового содержимого — импорт кода (шаг 7, §3.6.2).
   *
   * Содержимое уже проверено декодером (`decodeSquad`, §6.4), поэтому здесь нет
   * повторной валидации: остаётся только выдать новый `id` (номера отрядов не
   * хранятся) и положить отряд в конец списка. `null` — достигнут лимит 10.
   */
  function addFromContent(content: SquadContent): Squad | null {
    if (squads.value.length >= MAX_SQUADS) return null

    const squad: Squad = {
      id: createSquadId(),
      slots: content.slots.map((slot) => ({ ...slot })) as Squad['slots'],
      adjustments: content.adjustments.map((adjustment) => ({ ...adjustment }))
    }

    squads.value.push(squad)
    return squad
  }

  /**
   * Дублировать отряд: копия встаёт сразу после оригинала (§3.6.9).
   * `null` — отряда нет или достигнут лимит.
   */
  function duplicate(squadId: string): Squad | null {
    const index = squads.value.findIndex((squad) => squad.id === squadId)
    if (index === -1) return null
    if (squads.value.length >= MAX_SQUADS) return null

    const copy = copySquad(squads.value[index])
    squads.value.splice(index + 1, 0, copy)
    return copy
  }

  /** Очистить отряд: слоты и условия сбрасываются, id и номер остаются на месте. */
  function clear(squadId: string): boolean {
    const squad = findSquad(squadId)
    if (squad === null) return false

    squad.slots = [createSlot(), createSlot(), createSlot(), createSlot()]
    squad.adjustments = []
    return true
  }

  /** Удалить отряд. Номера остальных пересчитает список — они не хранятся. */
  function remove(squadId: string): boolean {
    const index = squads.value.findIndex((squad) => squad.id === squadId)
    if (index === -1) return false

    squads.value.splice(index, 1)
    return true
  }

  /**
   * Точечная правка слота. `patch` применяется к существующему объекту:
   * так Vue видит изменение через реактивный прокси и не пересоздаёт карточку.
   */
  function updateSlot(squadId: string, slotIndex: number, patch: Partial<TeamSlot>): void {
    const slot = findSquad(squadId)?.slots[slotIndex]
    if (!slot) return
    Object.assign(slot, patch)
  }

  function addAdjustment(squadId: string): void {
    const squad = findSquad(squadId)
    if (!squad || squad.adjustments.length >= MAX_ADJUSTMENTS) return
    squad.adjustments.push({ quarters: DEFAULT_ADJUSTMENT_QUARTERS, reason: '' })
  }

  function updateAdjustment(squadId: string, index: number, patch: Partial<Adjustment>): void {
    const adjustment = findSquad(squadId)?.adjustments[index]
    if (!adjustment) return
    Object.assign(adjustment, patch)
  }

  function removeAdjustment(squadId: string, index: number): void {
    const squad = findSquad(squadId)
    if (!squad) return
    squad.adjustments.splice(index, 1)
  }

  // --- Сохранение ---

  /** Ошибка хранилища: сообщаем один раз и дальше живём в памяти (§7.8). */
  function markUnavailable(): void {
    storageUnavailable = true
    if (warnedUnavailable) return
    warnedUnavailable = true
    push('error', t('storage.unavailable'))
  }

  /** Одна попытка записи. Ошибка quota/private mode не должна ломать интерфейс. */
  function writeNow(): void {
    if (!import.meta.client || storageUnavailable) return
    try {
      window.localStorage.setItem(SQUADS_STORAGE_KEY, serializeSquads(squads.value))
    } catch {
      markUnavailable()
    }
  }

  /** Отложенная запись: 300 мс после последнего изменения. */
  function save(): void {
    if (!import.meta.client || storageUnavailable) return
    if (saveTimer !== null) clearTimeout(saveTimer)
    saveTimer = setTimeout(() => {
      saveTimer = null
      writeNow()
    }, STORAGE_SAVE_DEBOUNCE_MS)
  }

  /** Записать немедленно: перед уходом со страницы отложенный таймер уже не сработает. */
  function flush(): void {
    if (saveTimer !== null) {
      clearTimeout(saveTimer)
      saveTimer = null
    }
    writeNow()
  }

  /**
   * Включить автосохранение: `watch` с `deep` ставится один раз из страницы
   * (`CalcPage`), а не в каждом компоненте. Возвращает функцию остановки.
   */
  function startAutosave(): WatchStopHandle {
    return watch(squads, () => save(), { deep: true })
  }

  /** Сохранить битые данные в отдельный ключ. `false` — записать не удалось. */
  function backupBroken(raw: string | null): boolean {
    if (raw === null || storageUnavailable) return false
    try {
      window.localStorage.setItem(`${SQUADS_BACKUP_PREFIX}${Date.now()}`, raw)
      return true
    } catch {
      return false
    }
  }

  /**
   * Прочитать сохранение при заходе на страницу (§7.8).
   * Вызывается из `onMounted`, поэтому до первой отрисовки виден пустой каркас,
   * а не мигание чужих данных: страница `/calc` и так рендерится только на клиенте.
   */
  function load(): void {
    if (!import.meta.client || loaded.value) return
    loaded.value = true

    let raw: string | null = null
    try {
      raw = window.localStorage.getItem(SQUADS_STORAGE_KEY)
    } catch {
      markUnavailable()
      return
    }

    const result = parseStoredSquads(raw, {
      characters: characterIndex,
      weapons: weaponIndex,
      createId: createSquadId
    })

    // Первый визит: оставляем отряд, созданный состоянием по умолчанию.
    if (result.status === 'empty') return

    // Пользователь удалил все отряды — это тоже состояние, которое нужно помнить.
    if (result.status === 'ok') {
      squads.value = result.squads
      return
    }

    const backedUp = backupBroken(raw)
    squads.value = [createSquad()]
    push('error', t(backedUp ? 'storage.brokenBackup' : 'storage.broken'))

    // Сразу заменяем битое значение рабочим: иначе при следующей перезагрузке
    // оно снова «найдётся», и пользователь получит второй тост про те же данные.
    writeNow()
  }

  return {
    squads,
    canAdd,
    loaded,
    findSquad,
    add,
    addFromContent,
    duplicate,
    clear,
    remove,
    updateSlot,
    addAdjustment,
    updateAdjustment,
    removeAdjustment,
    load,
    save,
    flush,
    startAutosave
  }
}
