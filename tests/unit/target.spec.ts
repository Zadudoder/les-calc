/**
 * tests/unit/target.spec.ts — правила авто-перехода цели (шаг 5, §3.6.3).
 *
 * Проверяем `utils/target.ts` без DOM: важно, что после выбора персонажа цель
 * идёт на его оружие, а после оружия — на следующий пустой слот, но не назад
 * и не через заполненные слоты.
 */

import { describe, expect, it } from 'vitest'
import type { Target } from '~/utils/target'
import { advanceTargetAfterPick, moveTargetField } from '~/utils/target'
import { CHARACTERS, makeSlot } from './fixtures'

const targetAt = (slotIndex: number, field: Target['field'] = 'character'): Target => ({
  squadId: 'squad-1',
  slotIndex,
  field
})

describe('после выбора персонажа', () => {
  it('цель переходит на оружие этой же карточки', () => {
    const slots = [makeSlot({ charId: CHARACTERS.mavuika.id }), makeSlot(), makeSlot(), makeSlot()]

    expect(advanceTargetAfterPick(targetAt(0), slots, 'character')).toEqual({
      squadId: 'squad-1',
      slotIndex: 0,
      field: 'weapon'
    })
  })
})

describe('после выбора оружия', () => {
  it('оружие выбрано раньше персонажа — цель на персонажа этой же карточки', () => {
    const slots = [makeSlot(), makeSlot({ weaponId: 101 }), makeSlot(), makeSlot()]

    expect(advanceTargetAfterPick(targetAt(1, 'weapon'), slots, 'weapon')).toEqual({
      squadId: 'squad-1',
      slotIndex: 1,
      field: 'character'
    })
  })

  it('персонаж есть — цель на персонажа следующего пустого слота', () => {
    const slots = [
      makeSlot({ charId: CHARACTERS.mavuika.id }),
      makeSlot({ charId: CHARACTERS.chongyun.id }),
      makeSlot(),
      makeSlot()
    ]

    expect(advanceTargetAfterPick(targetAt(0, 'weapon'), slots, 'weapon')).toEqual({
      squadId: 'squad-1',
      slotIndex: 2,
      field: 'character'
    })
  })

  it('слоты до текущего не переиспользуются: идём только вперёд', () => {
    const slots = [makeSlot(), makeSlot({ charId: CHARACTERS.mavuika.id }), makeSlot(), makeSlot()]

    // Слот 0 пуст, но он позади цели: следующая цель — слот 2, а не 0.
    expect(advanceTargetAfterPick(targetAt(1, 'weapon'), slots, 'weapon')).toEqual({
      squadId: 'squad-1',
      slotIndex: 2,
      field: 'character'
    })
  })

  it('после оружия 4-го слота цель снимается', () => {
    const slots = [
      makeSlot({ charId: CHARACTERS.mavuika.id }),
      makeSlot({ charId: CHARACTERS.chongyun.id }),
      makeSlot({ charId: CHARACTERS.xingqiu.id }),
      makeSlot({ charId: CHARACTERS.beidou.id })
    ]

    expect(advanceTargetAfterPick(targetAt(3, 'weapon'), slots, 'weapon')).toBeNull()
  })

  it('цель снимается, когда все персонажи уже стоят', () => {
    const slots = [
      makeSlot({ charId: CHARACTERS.mavuika.id }),
      makeSlot({ charId: CHARACTERS.chongyun.id }),
      makeSlot({ charId: CHARACTERS.xingqiu.id }),
      makeSlot({ charId: CHARACTERS.beidou.id })
    ]

    expect(advanceTargetAfterPick(targetAt(1, 'weapon'), slots, 'weapon')).toBeNull()
  })
})

describe('ручное переключение режима', () => {
  it('переносит цель на другое поле той же карточки', () => {
    expect(moveTargetField(targetAt(2, 'character'), 'weapon')).toEqual({
      squadId: 'squad-1',
      slotIndex: 2,
      field: 'weapon'
    })
  })

  it('не меняет слот и отряд', () => {
    const moved = moveTargetField(targetAt(3, 'weapon'), 'character')
    expect(moved.slotIndex).toBe(3)
    expect(moved.squadId).toBe('squad-1')
  })
})
