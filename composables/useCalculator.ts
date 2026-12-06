/**
 * composables/useCalculator.ts — обёртка над `utils/cost.ts` для компонентов (шаг 5).
 *
 * Канон: step-05-calculator-read.md §7.4. Сама арифметика — в `utils/cost.ts` (шаг 4),
 * модуль только подставляет индексы данных, чтобы компоненты не таскали `Map` с собой.
 *
 * Мемоизации внутри нет намеренно: функции чистые, а кэширует их `computed` в месте
 * использования — Vue пересчитает итог только при изменении отряда.
 */

import type { SquadContent, TeamSlot } from '~/types/les'
import {
  slotQuarters,
  squadTotals,
  type SlotQuarters,
  type SquadTotals
} from '~/utils/cost'
import { useData } from './useData'

/** Разбивка одного слота с его индексом — для списка слотов. */
export interface SlotBreakdownValue extends SlotQuarters {
  readonly index: number
}

export function useCalculator() {
  const { characterIndex, weaponIndex } = useData()

  /** L/E одного слота в четвертях. Условия сюда не входят (§2.1). */
  function slotBreakdown(slot: TeamSlot): SlotQuarters {
    return slotQuarters(slot, characterIndex, weaponIndex)
  }

  /** L/E всех слотов по порядку. */
  function breakdown(squad: SquadContent): SlotBreakdownValue[] {
    return squad.slots.map((slot, index) => ({ index, ...slotBreakdown(slot) }))
  }

  /** Полный расчёт: L, E, условия, сырой итог и итог не меньше нуля (§5.3). */
  function totals(squad: SquadContent): SquadTotals {
    return squadTotals(squad, characterIndex, weaponIndex)
  }

  return { slotBreakdown, breakdown, totals }
}
