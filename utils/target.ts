/**
 * utils/target.ts — правила авто-перехода цели по слотам (шаг 5).
 *
 * Канон: assets/dev-steps/step-05-calculator-read.md §3.6.3:
 *  - выбрали персонажа → цель на оружие этой же карточки;
 *  - выбрали оружие, персонаж уже есть → цель на персонажа следующего пустого слота
 *    (только вперёд; после оружия 4-го слота цель снимается);
 *  - выбрали оружие, персонажа ещё нет → цель на персонажа этой же карточки;
 *  - ручное переключение «Персонаж/Оружие» — на одноимённое поле той же карточки.
 *
 * Модуль чистый (ни Vue, ни DOM), чтобы правила можно было проверить тестами.
 */

import type { TeamSlot } from '~/types/les'

/** Поле, которое выбирается в каталоге. */
export type TargetField = 'character' | 'weapon'

/** Куда сейчас смотрит пользователь: отряд, слот и поле. */
export interface Target {
  readonly squadId: string
  readonly slotIndex: number
  readonly field: TargetField
}

/** Ручное переключение режима: та же карточка, другое поле. */
export function moveTargetField(target: Target, field: TargetField): Target {
  return { ...target, field }
}

/**
 * Следующая цель после выбора. `picked` — поле, значение которого только что поставили.
 * `slots` — слоты того отряда, к которому относится цель (в уже изменённом виде).
 * `null` — цель снимается.
 */
export function advanceTargetAfterPick(
  target: Target,
  slots: readonly TeamSlot[],
  picked: TargetField
): Target | null {
  if (picked === 'character') {
    return { ...target, field: 'weapon' }
  }

  const slot = slots[target.slotIndex]
  // Оружие выбрано раньше персонажа: закрываем эту карточку персонажем.
  if (slot === undefined || slot.charId === null) {
    return { ...target, field: 'character' }
  }

  // Ищем следующий пустой слот строго вперёд — так же, как идёт взгляд по отряду.
  for (let index = target.slotIndex + 1; index < slots.length; index += 1) {
    if (slots[index].charId === null) {
      return { ...target, slotIndex: index, field: 'character' }
    }
  }

  return null
}
