// scripts/icons.mjs — pnpm data:icons
// Берёт сырьё из data/raw/icons/{characters,weapons}/ (PNG с любыми именами),
// сопоставляет с записями снимка и пишет WebP 256×256 с alpha в public/icons/.
// Сопоставление: сначала по полю icon Yatta (UI_AvatarIcon_Xxx), затем по имени файла = gameId.

import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import { FILES, ICONS_OUT, ICONS_RAW, fail, note, readJson } from './lib/canon.mjs'

const SIZE = 256
const QUALITY = 80
const RASTER = new Set(['.png', '.webp', '.jpg', '.jpeg'])

async function listFiles(dir) {
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true })
    const files = []
    for (const entry of entries) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) files.push(...(await listFiles(full)))
      else if (RASTER.has(path.extname(entry.name).toLowerCase())) files.push(full)
    }
    return files
  } catch {
    return []
  }
}

async function convert(source, target) {
  await fs.mkdir(path.dirname(target), { recursive: true })
  const image = sharp(source, { failOn: 'error' })
  const meta = await image.metadata()
  if (!meta.width || !meta.height) throw new Error('не читается как картинка')
  await image
    .resize(SIZE, SIZE, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: QUALITY, alphaQuality: 100 })
    .toFile(target)
}

async function main() {
  const normalized = await readJson(FILES.normalized, null)
  if (!normalized) {
    fail('нет data/raw/normalized.json — сначала pnpm data:fetch')
    return
  }

  const jobs = []
  for (const [kind, list] of [
    ['characters', normalized.characters],
    ['weapons', normalized.weapons]
  ]) {
    const byIcon = new Map(list.map((record) => [record.icon, record]))
    const byGameId = new Map(list.map((record) => [record.gameId, record]))
    const files = await listFiles(path.join(ICONS_RAW, kind))
    const used = new Set()

    for (const file of files) {
      const base = path.basename(file, path.extname(file))
      const record = byIcon.get(base) ?? byGameId.get(base)
      if (!record) continue
      if (used.has(record.gameId)) continue
      used.add(record.gameId)
      jobs.push({ kind, record, file })
    }

    for (const record of list) {
      if (!used.has(record.gameId)) {
        note(`  ! нет сырья для ${kind} ${record.gameId} (${record.icon})`)
      }
    }
  }

  if (!jobs.length) {
    fail('нечего конвертировать: data/raw/icons/{characters,weapons}/ пусты или имена не совпали')
    return
  }

  let done = 0
  const failed = []
  for (const job of jobs) {
    const target = path.join(ICONS_OUT, job.kind, `${job.record.gameId}.webp`)
    try {
      await convert(job.file, target)
      done += 1
    } catch (error) {
      failed.push(`${path.basename(job.file)}: ${error.message}`)
    }
  }

  note(`сконвертировано: ${done} → public/icons/{characters,weapons}/*.webp (${SIZE}×${SIZE}, webp q${QUALITY})`)
  if (failed.length) {
    fail(`не удалось: ${failed.length}`)
    failed.forEach((line) => note(`  ! ${line}`))
  }
}

main().catch((error) => fail(`data:icons упал: ${error.stack || error.message}`))
