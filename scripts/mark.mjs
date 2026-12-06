// scripts/mark.mjs — pnpm data:mark <gameId|имя> <costType>
// Правит одну запись в data/overrides.json и ставит reviewed: true. Дальше: pnpm data:build.

import { CHARACTER_COSTS, FILES, WEAPON_COSTS, readJson, writeJson, fail, note } from './lib/canon.mjs'

const [query, costType] = process.argv.slice(2)
if (!query || !costType) {
  note('использование: pnpm data:mark <gameId|часть имени> <costType>')
  note('  персонажи: event_5 | standard_5 | epic_4 | free_4 | free_5 | traveler')
  note('  оружие:    event_5 | standard_5 | paid_4 | free_any')
  process.exitCode = 1
} else {
  const normalized = await readJson(FILES.normalized, null)
  if (!normalized) {
    fail('нет data/raw/normalized.json — сначала pnpm data:fetch')
    process.exit(1)
  }

  const kinds = [
    ['characters', normalized.characters, CHARACTER_COSTS],
    ['weapons', normalized.weapons, WEAPON_COSTS]
  ]
  const matches = []
  for (const [kind, list, allowed] of kinds) {
    for (const record of list) {
      if (record.gameId === query || record.nameRu.toLowerCase().includes(query.toLowerCase())) {
        matches.push({ kind, record, allowed })
      }
    }
  }

  if (matches.length !== 1) {
    fail(matches.length ? `неоднозначно (${matches.length}) — уточни gameId` : `не найдено: ${query}`)
    matches.slice(0, 10).forEach((m) => note(`  ${m.record.gameId}  ${m.record.nameRu} (${m.kind})`))
    process.exitCode = 1
  } else {
    const [{ kind, record, allowed }] = matches
    if (!allowed.includes(costType)) {
      fail(`"${costType}" недопустим для ${kind}; можно: ${allowed.join(' | ')}`)
      process.exitCode = 1
    } else {
      const overrides = await readJson(FILES.overrides, { characters: {}, weapons: {} })
      overrides[kind] ??= {}
      overrides[kind][record.gameId] = { ...overrides[kind][record.gameId], costType, reviewed: true }
      await writeJson(FILES.overrides, overrides)
      note(`${kind} ${record.gameId} ${record.nameRu} (${record.rarity}★) → ${costType}, reviewed: true`)
      note('дальше: pnpm data:build && pnpm data:validate')
    }
  }
}
