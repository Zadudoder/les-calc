// scripts/review.mjs — pnpm data:review [--all]
// Быстрый проход по неразмеченным 4★: p = paid_4 (БП/лимитированный баннер), f = free_any, s = пропустить, q = выход.
// Пишет только data/overrides.json; сборка — отдельно (pnpm data:build).

import readline from 'node:readline/promises'
import { stdin as input, stdout as output } from 'node:process'
import { FILES, readJson, writeJson, note, fail } from './lib/canon.mjs'

const all = process.argv.includes('--all')

async function main() {
  const characters = await readJson(FILES.characters, null)
  const weapons = await readJson(FILES.weapons, null)
  if (!characters || !weapons) {
    fail('нет собранных данных — сначала pnpm data:build')
    return
  }
  const overrides = await readJson(FILES.overrides, { characters: {}, weapons: {} })

  const isReviewed = (kind, gameId) => overrides?.[kind]?.[gameId]?.reviewed === true
  const queue = [
    ...weapons.filter((weapon) => weapon.rarity === 4 && !isReviewed('weapons', weapon.gameId)),
    ...(all ? characters.filter((character) => !isReviewed('characters', character.gameId)) : [])
  ]
  if (!queue.length) {
    note('всё размечено, очередь пуста')
    return
  }
  if (!input.isTTY) {
    fail('интерактивный режим недоступен — используй pnpm data:mark <gameId> <costType>')
    return
  }

  note(`к разметке: ${queue.length}`)
  note('p = paid_4 (БП / лимитированный баннер) · f = free_any · s = пропустить · q = выход')
  const rl = readline.createInterface({ input, output })

  let index = 0
  for (const record of queue) {
    index += 1
    const kind = 'type' in record ? 'weapons' : 'characters'
    const heading = `${index}/${queue.length}  ${record.name.ru}  (${record.rarity}★, ${record.type ?? record.weaponType}, ${record.gameId})`
    const answer = (await rl.question(`${heading}\n  p/f/s/q > `)).trim().toLowerCase()

    if (answer === 'q') break
    if (answer !== 'p' && answer !== 'f') continue

    const costType = answer === 'p' ? (kind === 'weapons' ? 'paid_4' : 'event_5') : 'free_any'
    overrides[kind][record.gameId] = { ...overrides[kind][record.gameId], costType, reviewed: true }
    await writeJson(FILES.overrides, overrides)
    note(`  → ${costType}`)
  }

  rl.close()
  note('сохранено в data/overrides.json. Дальше: pnpm data:build && pnpm data:validate')
}

main().catch((error) => fail(`data:review упал: ${error.stack || error.message}`))
