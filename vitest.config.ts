/**
 * vitest.config.ts — unit-тесты движка (шаг 4).
 *
 * Настроен отдельно от Nuxt: `utils/*` — чистый TypeScript без Vue и Nuxt-рантайма,
 * поэтому тестам не нужен `@nuxt/test-utils` и поднятие Nuxt-сервера.
 * Алиасы `~`/`@` повторяют tsconfig Nuxt, чтобы тесты импортировали модули как приложение.
 */

import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const root = fileURLToPath(new URL('.', import.meta.url)).replace(/[\\/]+$/, '')

export default defineConfig({
  resolve: {
    alias: [
      { find: /^~(?=\/|$)/, replacement: root },
      { find: /^@(?=\/|$)/, replacement: root }
    ]
  },
  test: {
    environment: 'node',
    include: ['tests/unit/**/*.spec.ts']
  }
})
