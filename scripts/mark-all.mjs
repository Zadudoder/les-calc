// scripts/mark-all.mjs — pnpm data:mark-all <costType> [--dry-run]
// Массово ставит costType + reviewed:true всем неразмеченным 4★ оружию.
// Сценарий владельца: `free_any` оптом, потом точечно `data:mark "<имя>" paid_4`.

import { FILES, WEAPON_COSTS, readJson, writeJson, note, fail } from './lib/canon.mjs'

const [costType, ...flags] = process.argv.slice(2)
const dryRun = flags.includes('--dry-run')

if (!costType || !WEAPON_COSTS.includes(costType)) {
  fail(`укажи costType: ${WEAPON_COSTS.join(' | ')}`)
  process.exit(1)
}

const weapons = await readJson(FILES.weapons, null)
if (!weapons) {
  fail('нет data/weapons.json — сначала pnpm data:build')
  process.exit(1)
}

const overrides = await readJson(FILES.overrides, { characters: {}, weapons: {} })
const pending = weapons.filter(
  (weapon) => weapon.rarity === 4 && overrides?.weapons?.[weapon.gameId]?.reviewed !== true
)

if (!pending.length) {
  note('нечего размечать: все 4★ уже reviewed')
  process.exit(0)
}

overrides.weapons ??= {}
for (const weapon of pending) {
  overrides.weapons[weapon.gameId] = { ...overrides.weapons[weapon.gameId], costType, reviewed: true }
}

note(`${dryRun ? '[dry-run] ' : ''}4★ оружие → ${costType}: ${pending.length}`)
pending.slice(0, 10).forEach((weapon) => note(`  ${weapon.gameId} ${weapon.name.ru}`))
if (pending.length > 10) note(`  … ещё ${pending.length - 10}`)

if (!dryRun) {
  await writeJson(FILES.overrides, overrides)
  note('сохранено в data/overrides.json. Дальше: pnpm data:build && pnpm data:validate')
}
