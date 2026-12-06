// scripts/build-data.mjs — pnpm data:build
// normalized.json + overrides.json + id-map.json -> data/{characters,weapons,version}.json (+ id-map).
// Валидация идёт ДО записи: при ошибке на диске остаётся предыдущая рабочая версия.

import fs from 'node:fs/promises'
import path from 'node:path'
import {
  DATA,
  FILES,
  ICONS_OUT,
  WEAPON_TYPE_LIST,
  fail,
  note,
  readJson,
  writeJson
} from './lib/canon.mjs'
import { assemble, classifyCharacter, classifyWeapon, validate } from './lib/model.mjs'

const TYPE_LABEL = { sword: 'Одноручное', claymore: 'Двуручное', polearm: 'Древковое', bow: 'Лук', catalyst: 'Катализатор' }

function sortOverrides(overrides) {
  const sortKeys = (object) =>
    Object.fromEntries(
      Object.entries(object || {}).sort(([a], [b]) => {
        const numericA = Number(a)
        const numericB = Number(b)
        if (!Number.isNaN(numericA) && !Number.isNaN(numericB)) return numericA - numericB
        return a.localeCompare(b)
      })
    )
  return { characters: sortKeys(overrides.characters), weapons: sortKeys(overrides.weapons) }
}

/** Первый запуск: засеваем overrides из канона. 4★ оружие остаётся reviewed: false — это рука владельца. */
async function seedOverrides(normalized) {
  const overrides = { characters: {}, weapons: {} }
  for (const record of normalized.characters) {
    overrides.characters[record.gameId] = { costType: classifyCharacter(record), reviewed: true }
  }
  for (const record of normalized.weapons) {
    overrides.weapons[record.gameId] = {
      costType: classifyWeapon(record),
      reviewed: record.rarity !== 4
    }
  }
  await writeJson(FILES.overrides, sortOverrides(overrides))
  note('  data/overrides.json создан из канона: 4★ оружие помечено reviewed:false — его размечает владелец')
  return overrides
}

async function writeReviewReport(weapons, overrides) {
  const rows = weapons.filter(
    (weapon) => weapon.rarity === 4 && overrides?.weapons?.[weapon.gameId]?.reviewed !== true
  )
  if (!rows.length) {
    await fs.rm(path.join(DATA, 'review', 'weapons-4star.md'), { force: true }).catch(() => {})
    return 0
  }
  const groups = Object.fromEntries(WEAPON_TYPE_LIST.map((type) => [type, []]))
  for (const weapon of rows) groups[weapon.type].push(weapon)

  const lines = [
    '# 4★ оружие без разметки',
    '',
    `Всего: **${rows.length}**. Сейчас у всех стоит \`free_any\` (0 очков) и \`reviewed: false\`.`,
    '',
    'Правило: **БП или лимитированный оружейный баннер → `paid_4`**, остальное 4★ → `free_any`.',
    'R1 бесплатно, дальше +0,25 за пробуждение (R5 = 1). Сверять по `genshin.guru`.',
    '',
    'Отметить: `pnpm data:mark <gameId> paid_4` (остальные оставить как есть — `pnpm data:mark <gameId> free_any`).',
    ''
  ]
  for (const type of WEAPON_TYPE_LIST) {
    const list = groups[type].sort((a, b) => a.name.ru.localeCompare(b.name.ru, 'ru'))
    if (!list.length) continue
    lines.push(`## ${TYPE_LABEL[type]} (${list.length})`, '')
    lines.push('| gameId | Название | Отметка |')
    lines.push('|---|---|---|')
    for (const weapon of list) lines.push(`| ${weapon.gameId} | ${weapon.name.ru} |  |`)
    lines.push('')
  }

  await fs.mkdir(path.join(DATA, 'review'), { recursive: true })
  await fs.writeFile(path.join(DATA, 'review', 'weapons-4star.md'), `${lines.join('\n')}\n`, 'utf8')
  return rows.length
}

async function main() {
  const normalized = await readJson(FILES.normalized, null)
  if (!normalized) {
    fail('нет data/raw/normalized.json — сначала pnpm data:fetch')
    return
  }

  const overrides = (await readJson(FILES.overrides, null)) ?? (await seedOverrides(normalized))
  const idMap = await readJson(FILES.idMap, { characters: {}, weapons: {} })
  const beforeIds = JSON.stringify(idMap)

  const { characters, weapons, version, idMap: nextIdMap, errors } = assemble(normalized, overrides, idMap)

  if (errors.length) {
    fail(`сборка остановлена, файлы не тронуты:\n  ${errors.join('\n  ')}`)
    return
  }

  const { errors: validationErrors, unmarked, counts } = await validate({ characters, weapons, overrides })
  if (validationErrors.length) {
    fail(`валидация не прошла, файлы не тронуты:\n  ${validationErrors.join('\n  ')}`)
    return
  }

  await writeJson(FILES.characters, characters)
  await writeJson(FILES.weapons, weapons)
  await writeJson(FILES.version, version)
  await writeJson(FILES.idMap, nextIdMap)
  await writeJson(FILES.overrides, sortOverrides(overrides))

  const unreviewed = await writeReviewReport(weapons, overrides)

  note(`готово: ${counts.characters} персонажей (5★ ${counts.characters5}, 4★ ${counts.characters4})`)
  note(`         ${counts.weapons} оружий (5★ ${counts.weapons5}, 4★ ${counts.weapons4}, 3★ ${counts.weapons3})`)
  note(`         идемпотентность id: ${beforeIds === JSON.stringify(nextIdMap) ? 'id не менялись' : 'выданы новые id'}`)
  if (unreviewed) {
    note(`         ${unreviewed} позиций 4★ оружия ждут разметки → data/review/weapons-4star.md`)
    note('         pnpm data:validate будет красным, пока они не отмечены')
  }
  note(`иконки: ${ICONS_OUT.replace(process.cwd() + path.sep, '')}`)
}

main().catch((error) => fail(`data:build упал: ${error.stack || error.message}`))
