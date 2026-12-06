/**
 * tests/unit/storage.spec.ts — сохранение отрядов в localStorage (шаг 6).
 *
 * Канон: step-06-squad-actions.md §7.8 и §3.6.10.
 * `utils/storage.ts` — чистый модуль, поэтому проверяем его без Nuxt и без браузера:
 * формат, терпимость к испорченным данным и границы лимитов.
 */

import { describe, expect, it } from 'vitest'
import type { Squad } from '~/types/les'
import type { StorageContext } from '~/utils/storage'
import { parseStoredSquads, serializeSquads } from '~/utils/storage'
import { charactersIndex, weaponsIndex, makeSquad, adjustment } from './fixtures'

/** Фабрика id со счётчиком: в тесте важно, что id действительно новый. */
function makeContext(): StorageContext {
  let next = 0
  return {
    characters: charactersIndex,
    weapons: weaponsIndex,
    createId: () => {
      next += 1
      return `generated-${next}`
    }
  }
}

/** Один «сырой» отряд в том виде, в каком он лежит в localStorage. */
function storedSquad(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: 'stored-1',
    slots: [0, 1, 2, 3].map(() => ({ charId: null, constellation: 0, level: 90, weaponId: null, refinement: 1 })),
    adjustments: [],
    ...overrides
  }
}

/** Готовый JSON сохранения. */
function payload(squads: unknown[], version = 1): string {
  return JSON.stringify({ v: version, squads })
}

const filledSquad: Squad = {
  id: 'squad-1',
  ...makeSquad(
    [{ charId: 1, constellation: 2, level: 95, weaponId: 101, refinement: 3 }],
    [adjustment(-4, 'С6 Чунь Юнь')]
  )
}

describe('serializeSquads', () => {
  it('пишет версию формата и только известные поля', () => {
    const json = JSON.parse(serializeSquads([filledSquad]))

    expect(json.v).toBe(1)
    expect(json.squads).toHaveLength(1)
    expect(Object.keys(json.squads[0]).sort()).toEqual(['adjustments', 'id', 'slots'])
    expect(json.squads[0].slots[0]).toEqual({
      charId: 1,
      constellation: 2,
      level: 95,
      weaponId: 101,
      refinement: 3
    })
    expect(json.squads[0].adjustments).toEqual([{ quarters: -4, reason: 'С6 Чунь Юнь' }])
  })

  it('сохранение и чтение возвращают тот же отряд', () => {
    expect(parseStoredSquads(serializeSquads([filledSquad]), makeContext())).toEqual({
      status: 'ok',
      squads: [filledSquad]
    })
  })
})

describe('parseStoredSquads: состояние хранилища', () => {
  it('пустое значение — первый визит', () => {
    expect(parseStoredSquads(null, makeContext())).toEqual({ status: 'empty' })
    expect(parseStoredSquads('  ', makeContext())).toEqual({ status: 'empty' })
  })

  it('пустой список — пользователь удалил все отряды', () => {
    expect(parseStoredSquads(payload([]), makeContext())).toEqual({ status: 'ok', squads: [] })
  })

  it('не JSON — битые данные', () => {
    expect(parseStoredSquads('{{{', makeContext())).toEqual({ status: 'broken' })
  })

  it('чужая версия формата — битые данные, а не угадывание', () => {
    expect(parseStoredSquads(payload([storedSquad()], 2), makeContext())).toEqual({ status: 'broken' })
    expect(parseStoredSquads(payload([storedSquad()], 0), makeContext())).toEqual({ status: 'broken' })
  })

  it('список отрядов не массив — битые данные', () => {
    expect(parseStoredSquads(JSON.stringify({ v: 1, squads: 'nope' }), makeContext())).toEqual({
      status: 'broken'
    })
  })

  it('ни один отряд не выжил — битые данные', () => {
    expect(parseStoredSquads(payload([{ id: 'x', slots: [] }, 42, null]), makeContext())).toEqual({
      status: 'broken'
    })
  })
})

describe('parseStoredSquads: лояльный разбор', () => {
  it('неизвестный персонаж обнуляет слот, но отряд остаётся', () => {
    const result = parseStoredSquads(
      payload([
        storedSquad({
          slots: [
            { charId: 999, constellation: 3, level: 100, weaponId: 101, refinement: 2 },
            { charId: null, constellation: 0, level: 90, weaponId: null, refinement: 1 },
            { charId: null, constellation: 0, level: 90, weaponId: null, refinement: 1 },
            { charId: null, constellation: 0, level: 90, weaponId: null, refinement: 1 }
          ]
        })
      ]),
      makeContext()
    )

    expect(result.status).toBe('ok')
    if (result.status !== 'ok') return
    expect(result.squads[0].slots[0]).toEqual({
      charId: null,
      constellation: 0,
      level: 100,
      weaponId: null,
      refinement: 1
    })
  })

  it('оружие не того типа убирается, персонаж остаётся', () => {
    // Чунь Юнь — двуручный меч, 101 — одноручный.
    const result = parseStoredSquads(
      payload([
        storedSquad({
          slots: [
            { charId: 3, constellation: 0, level: 90, weaponId: 101, refinement: 4 },
            { charId: null, constellation: 0, level: 90, weaponId: null, refinement: 1 },
            { charId: null, constellation: 0, level: 90, weaponId: null, refinement: 1 },
            { charId: null, constellation: 0, level: 90, weaponId: null, refinement: 1 }
          ]
        })
      ]),
      makeContext()
    )

    expect(result.status).toBe('ok')
    if (result.status !== 'ok') return
    expect(result.squads[0].slots[0]).toMatchObject({ charId: 3, weaponId: null, refinement: 1 })
  })

  it('значения вне диапазонов заменяются безопасными', () => {
    const result = parseStoredSquads(
      payload([
        storedSquad({
          slots: [
            // Элой: созвездий нет, поэтому 4 превращается в 0.
            { charId: 7, constellation: 4, level: 42, weaponId: 105, refinement: 9 },
            { charId: null, constellation: 0, level: 90, weaponId: null, refinement: 1 },
            { charId: null, constellation: 0, level: 90, weaponId: null, refinement: 1 },
            { charId: null, constellation: 0, level: 90, weaponId: null, refinement: 1 }
          ]
        })
      ]),
      makeContext()
    )

    expect(result.status).toBe('ok')
    if (result.status !== 'ok') return
    expect(result.squads[0].slots[0]).toEqual({
      charId: 7,
      constellation: 0,
      level: 90,
      weaponId: 105,
      refinement: 1
    })
  })

  it('пустые и испорченные строки «Учесть» отбрасываются, лимит 10 соблюдается', () => {
    const adjustments = Array.from({ length: 12 }, (_, index) => ({ quarters: -(index + 1), reason: '' }))
    const result = parseStoredSquads(
      payload([storedSquad({ adjustments: [...adjustments, { quarters: 0, reason: 'ноль' }, 'мусор'] })]),
      makeContext()
    )

    expect(result.status).toBe('ok')
    if (result.status !== 'ok') return
    expect(result.squads[0].adjustments).toHaveLength(10)
    expect(result.squads[0].adjustments[0]).toEqual({ quarters: -1, reason: '' })
  })

  it('причина обрезается по краям и по 32 code points', () => {
    const long = '🙂'.repeat(40)
    const result = parseStoredSquads(
      payload([
        storedSquad({
          adjustments: [
            { quarters: -1, reason: '  причина  ' },
            { quarters: -2, reason: long }
          ]
        })
      ]),
      makeContext()
    )

    expect(result.status).toBe('ok')
    if (result.status !== 'ok') return
    expect(result.squads[0].adjustments[0].reason).toBe('причина')
    // 32 эмодзи, а не 32 UTF-16 единицы и не 64.
    expect(Array.from(result.squads[0].adjustments[1].reason)).toHaveLength(32)
  })

  it('повтор id не ломает список: второму отряду выдаётся новый', () => {
    const result = parseStoredSquads(payload([storedSquad(), storedSquad()]), makeContext())

    expect(result.status).toBe('ok')
    if (result.status !== 'ok') return
    expect(result.squads.map((squad) => squad.id)).toEqual(['stored-1', 'generated-1'])
  })

  it('id, которого нет, генерируется', () => {
    const result = parseStoredSquads(payload([storedSquad({ id: 42 })]), makeContext())

    expect(result.status).toBe('ok')
    if (result.status !== 'ok') return
    expect(result.squads[0].id).toBe('generated-1')
  })

  it('лишние отряды сверх лимита 10 не восстанавливаются', () => {
    const squads = Array.from({ length: 12 }, (_, index) => storedSquad({ id: `s${index}` }))
    const result = parseStoredSquads(payload(squads), makeContext())

    expect(result.status).toBe('ok')
    if (result.status !== 'ok') return
    expect(result.squads).toHaveLength(10)
  })
})
