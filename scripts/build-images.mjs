/**
 * Генерация статических картинок проекта: OG-картинка, постер видео и иконки манифеста.
 *
 * Зачем скрипт, а не «просто файлы»: картинки нельзя править руками в редакторе
 * воспроизводимо, а логотип и цвета бренда должны оставаться единым источником
 * (`assets/svg/Logo.svg` + токены из `assets/css/main.css`).
 *
 * Запуск: `pnpm images` (нужен `sharp` — он уже есть в devDependencies).
 *
 * Шрифт текста: в SVG указан `Segoe UI` с запасными `Arial, sans-serif`. Noto Sans
 * в проекте лежит только в woff2 (его не видит fontconfig), поэтому подписи на картинках
 * набраны системным гротеском — на 1200×630 это неразличимо, но формально это не Noto Sans.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import sharp from 'sharp'

const ROOT = resolve(import.meta.dirname, '..')
const LOGO = resolve(ROOT, 'assets/svg/Logo.svg')
const FONT = 'Segoe UI, Arial, sans-serif'

/** Цвета — те же значения, что у токенов в `assets/css/main.css` (светлая тема). */
const C = {
  bg: '#FBF7FF',
  purpleSoft: '#F3EBFF',
  text: '#1D0038',
  muted: '#5B5266',
  l: '#B45309',
  e: '#6D28D9',
  s: '#047857',
}

async function writeFileEnsured(path, data) {
  const out = resolve(ROOT, path)
  await mkdir(dirname(out), { recursive: true })
  await writeFile(out, data)
  console.log(`✓ ${path}`)
}

/** Постер для фасада видео: тёмный фиолетовый градиент и логотип по центру. */
async function buildPoster() {
  const background = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#1D0038"/>
        <stop offset="0.55" stop-color="#4C0A8C"/>
        <stop offset="1" stop-color="#5E0DAC"/>
      </linearGradient>
      <radialGradient id="glow" cx="50%" cy="50%" r="50%">
        <stop offset="0" stop-color="#A78BFA" stop-opacity="0.55"/>
        <stop offset="1" stop-color="#A78BFA" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#bg)"/>
    <circle cx="1080" cy="110" r="430" fill="url(#glow)"/>
    <circle cx="170" cy="670" r="330" fill="url(#glow)" opacity="0.7"/>
    <g fill="none" stroke="#F3EBFF" stroke-opacity="0.14" stroke-width="2">
      <circle cx="640" cy="360" r="240"/>
      <circle cx="640" cy="360" r="330"/>
      <circle cx="640" cy="360" r="420"/>
    </g>
  </svg>`)

  const logo = await sharp(LOGO).resize({ width: 520 }).png().toBuffer()

  const poster = await sharp(background)
    .composite([{ input: logo, gravity: 'center' }])
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer()

  await writeFileEnsured('public/video/miron.jpg', poster)
}

/** OG-картинка 1200×630: логотип, название и формула. */
async function buildOg() {
  const background = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="0.7" y2="1">
        <stop offset="0" stop-color="#FFFFFF"/>
        <stop offset="0.55" stop-color="${C.purpleSoft}"/>
        <stop offset="1" stop-color="${C.bg}"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="630" fill="url(#bg)"/>
    <circle cx="1105" cy="40" r="240" fill="${C.purpleSoft}"/>
    <circle cx="95" cy="600" r="190" fill="${C.purpleSoft}"/>

    <text x="600" y="352" text-anchor="middle" font-family="${FONT}" font-size="46" font-weight="600" fill="${C.text}">LES — калькулятор отрядов</text>
    <text x="600" y="474" text-anchor="middle" font-family="${FONT}" font-size="88" font-weight="700" xml:space="preserve"><tspan fill="${C.l}">L</tspan><tspan fill="${C.muted}"> + </tspan><tspan fill="${C.e}">E</tspan><tspan fill="${C.muted}"> = </tspan><tspan fill="${C.s}">S</tspan></text>
    <text x="600" y="566" text-anchor="middle" font-family="${FONT}" font-size="26" fill="${C.muted}">les.zadudoder.ru</text>
  </svg>`)

  const logo = await sharp(LOGO).resize({ width: 190 }).png().toBuffer()

  const og = await sharp(background)
    .composite([{ input: logo, top: 52, left: 505 }])
    .png({ compressionLevel: 9 })
    .toBuffer()

  await writeFileEnsured('public/og/og.png', og)
}

/** Иконки манифеста: логотип на светлой подложке, без прозрачности по краям. */
async function buildIcons() {
  for (const size of [192, 512]) {
    const logo = await sharp(LOGO)
      .resize({ width: Math.round(size * 0.6) })
      .png()
      .toBuffer()

    const icon = await sharp({
      create: {
        width: size,
        height: size,
        channels: 4,
        background: C.bg,
      },
    })
      .composite([{ input: logo, gravity: 'center' }])
      .png({ compressionLevel: 9 })
      .toBuffer()

    await writeFileEnsured(`public/icon-${size}.png`, icon)
  }
}

await buildPoster()
await buildOg()
await buildIcons()
