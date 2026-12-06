/**
 * composables/useData.ts — данные каталога в памяти (шаг 5).
 *
 * Канон: assets/dev-steps/step-05-calculator-read.md §«Что сделать» п.1:
 *  - `data/characters.json`, `data/weapons.json`, `data/version.json`;
 *  - индексы `Map<number, …>` по внутреннему `id` (не по `gameId` — он только для сопоставления);
 *  - проверка версии данных.
 *
 * JSON импортируется статически и попадает в бандл калькулятора: страница и так
 * клиентская (`routeRules: '/calc': { ssr: false }`), а лишний запрос к `/data/*.json`
 * добавил бы мигание пустого каталога и зависимость от настроек статики на сервере.
 *
 * Данные не меняются во время работы страницы, поэтому здесь нет реактивности:
 * массивы и `Map` создаются один раз на модуль. Реактивность появляется выше —
 * в отрядах и фильтрах.
 */

import charactersJson from '~/data/characters.json'
import versionJson from '~/data/version.json'
import weaponsJson from '~/data/weapons.json'
import type { Character, Weapon } from '~/types/les'

/** Снимок данных: `data/version.json` (шаг 3). */
export interface DataVersion {
  gameVersion: string
  snapshotDate: string
  source: string
  counts: { characters: number; weapons: number }
}

// JSON приходит с широкими типами (`rarity: number`, `element: string`), поэтому
// сужаем один раз здесь. Источник истины формы — `types/les.ts` и `scripts/validate-data.mjs`.
export const characters = charactersJson as unknown as Character[]
export const weapons = weaponsJson as unknown as Weapon[]
export const version = versionJson as DataVersion

/** Индексы по внутреннему `id` — их ждёт `utils/cost.ts`. */
export const characterIndex: ReadonlyMap<number, Character> = new Map(
  characters.map((character) => [character.id, character])
)
export const weaponIndex: ReadonlyMap<number, Weapon> = new Map(weapons.map((weapon) => [weapon.id, weapon]))

/**
 * Счётчики `version.json` должны совпадать с фактическими массивами.
 * Расхождение значит, что JSON пересобрали не полностью или забыли `pnpm data:build`;
 * расчёт при этом не ломается, поэтому это предупреждение, а не исключение.
 */
export const countsMatch =
  version.counts.characters === characters.length && version.counts.weapons === weapons.length

if (import.meta.dev && !countsMatch) {
  console.warn(
    `[LES] version.json: ${version.counts.characters} персонажей и ${version.counts.weapons} оружия, ` +
      `а в данных ${characters.length} и ${weapons.length}. Запустите pnpm data:build.`
  )
}

/** Всё, что нужно каталогу и расчёту: массивы, индексы и снимок версии. */
export function useData() {
  return { characters, weapons, characterIndex, weaponIndex, version, countsMatch }
}
