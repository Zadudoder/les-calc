// scripts/validate-data.mjs — pnpm data:validate
// Проверяет то, что реально лежит в data/*.json: структуру, иконки, разметку.

import { FILES, fail, note, readJson } from './lib/canon.mjs'
import { validate } from './lib/model.mjs'

async function main() {
  const characters = await readJson(FILES.characters, null)
  const weapons = await readJson(FILES.weapons, null)
  const version = await readJson(FILES.version, null)
  const overrides = await readJson(FILES.overrides, {})

  if (!characters || !weapons || !version) {
    fail('нет data/characters.json / weapons.json / version.json — сначала pnpm data:build')
    return
  }

  const { errors, unmarked, counts } = await validate({ characters, weapons, overrides })

  if (version.counts?.characters !== counts.characters || version.counts?.weapons !== counts.weapons) {
    errors.push(
      `version.json: counts ${JSON.stringify(version.counts)} не сходятся с файлами ` +
        `(${counts.characters} персонажей, ${counts.weapons} оружий)`
    )
  }

  if (unmarked.length) {
    const weaponsUnmarked = unmarked.filter((line) => line.startsWith('weapon'))
    const charactersUnmarked = unmarked.filter((line) => line.startsWith('character'))
    note(`НЕРАЗМЕЧЕНО: ${unmarked.length} (персонажи ${charactersUnmarked.length}, оружие ${weaponsUnmarked.length})`)
    for (const line of charactersUnmarked) note(`  ${line}`)
    for (const line of weaponsUnmarked.slice(0, 15)) note(`  ${line}`)
    if (weaponsUnmarked.length > 15) note(`  … ещё ${weaponsUnmarked.length - 15}, полный список — data/review/weapons-4star.md`)
    note('отметить: pnpm data:mark <gameId> <costType>  |  интерактивно: pnpm data:review')
  }

  if (errors.length) {
    fail(`ОШИБКИ (${errors.length}):\n  ${errors.join('\n  ')}`)
    return
  }

  note(
    `ok: ${counts.characters} персонажей (5★ ${counts.characters5} / 4★ ${counts.characters4}), ` +
      `${counts.weapons} оружий (5★ ${counts.weapons5} / 4★ ${counts.weapons4} / 3★ ${counts.weapons3})`
  )
  if (unmarked.length) {
    fail('валидация не пройдена: есть неразмеченные записи 5★/4★')
    return
  }
  note(`версия данных: ${version.gameVersion} · снимок ${version.snapshotDate} · ${version.source}`)
}

main().catch((error) => fail(`data:validate упал: ${error.stack || error.message}`))
