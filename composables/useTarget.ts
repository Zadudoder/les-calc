/**
 * composables/useTarget.ts — цель каталога и режим «Персонаж/Оружие» (шаг 5).
 *
 * Канон: step-05-calculator-read.md §3.6.3 и §7.4.
 *
 * Цель — это не «выделение в каталоге», а место, куда попадёт выбор:
 * `{ squadId, slotIndex, field }`. Режим каталога всегда следует за целью;
 * ручное переключение режима переносит цель на другое поле той же карточки.
 *
 * Правила перехода живут в `utils/target.ts` — здесь только состояние.
 */

import { computed } from 'vue'
import type { TeamSlot } from '~/types/les'
import { advanceTargetAfterPick, moveTargetField, type Target, type TargetField } from '~/utils/target'

export type CatalogMode = TargetField

const TARGET_KEY = 'les:target'
const MODE_KEY = 'les:catalog:mode'

export function useTarget() {
  const target = useState<Target | null>(TARGET_KEY, () => null)
  const mode = useState<CatalogMode>(MODE_KEY, () => 'character')

  /** Клик по полю слота: цель встаёт на него, каталог переключается в тот же режим. */
  function selectTarget(squadId: string, slotIndex: number, field: TargetField): void {
    target.value = { squadId, slotIndex, field }
    mode.value = field
  }

  /**
   * Ручное переключение режима. Если цель есть — она переезжает на одноимённое поле
   * той же карточки (персонаж ↔ оружие); если нет — меняется только каталог.
   */
  function setMode(next: CatalogMode): void {
    mode.value = next
    if (target.value !== null) target.value = moveTargetField(target.value, next)
  }

  function clearTarget(): void {
    target.value = null
  }

  /**
   * Передвинуть цель после выбора значения. `slots` — уже изменённые слоты отряда,
   * к которому относится цель: правила перехода смотрят на их содержимое.
   */
  function advanceAfterPick(slots: readonly TeamSlot[]): void {
    if (target.value === null) return
    const next = advanceTargetAfterPick(target.value, slots, target.value.field)
    target.value = next
    if (next !== null) mode.value = next.field
  }

  /** Цель стоит на этом поле этого слота? Для жёлтой рамки и подписи «Выбираете». */
  function isActive(squadId: string, slotIndex: number, field: TargetField): boolean {
    const current = target.value
    return current !== null && current.squadId === squadId && current.slotIndex === slotIndex && current.field === field
  }

  /** Цель относится к этому отряду? Нужно, чтобы подсветить активную карточку отряда. */
  const targetSquadId = computed(() => target.value?.squadId ?? null)

  return { target, mode, targetSquadId, selectTarget, setMode, clearTarget, advanceAfterPick, isActive }
}
