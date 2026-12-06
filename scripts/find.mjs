// scripts/find.mjs — pnpm data:find <часть имени|gameId>
// Ищет запись в снимке и показывает, как она сейчас размечена.

import { FILES, readJson, note, fail } from './lib/canon.mjs'

const query = (process.argv[2] || '').toLowerCase()
if (!query) {
  note('использование: pnpm data:find <часть имени|gameId>')
  process.exitCode = 1
} else {
  const characters = await readJson(FILES.characters, [])
  const weapons = await readJson(FILES.weapons, [])
  const overrides = await readJson(FILES.overrides, { characters: {}, weapons: {} })
  if (!characters.length && !weapons.length) {
    fail('нет data/characters.json — сначала pnpm data:build')
    process.exit(1)
  }

  const hit = (record) =>
    record.gameId.toLowerCase() === query ||
    record.name.ru.toLowerCase().includes(query) ||
    record.name.en.toLowerCase().includes(query)

  const rows = [
    ...characters.filter(hit).map((record) => ({ kind: 'character', record })),
    ...weapons.filter(hit).map((record) => ({ kind: 'weapon', record }))
  ]

  if (!rows.length) {
    note(`не найдено: ${query}`)
    process.exitCode = 1
  } else {
    for (const { kind, record } of rows) {
      const type = record.weaponType ?? record.type
      const reviewed = overrides?.[kind === 'weapon' ? 'weapons' : 'characters']?.[record.gameId]?.reviewed === true
      note(
        `${record.gameId}\t${record.id}\t${record.name.ru} / ${record.name.en}\t${record.rarity}★\t` +
          `${type}\t${record.costType}\t${reviewed ? 'reviewed' : 'НЕ ОТМЕЧЕНО'}`
      )
    }
  }
}
