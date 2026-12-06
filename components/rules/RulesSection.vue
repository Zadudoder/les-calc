<script setup lang="ts">
import type { RulesLinkKey, RulesSectionContent } from '~/locales/rules.ru'

/**
 * Одна секция правил: заголовок H2 и блоки контента по порядку.
 *
 * `block.kind` — дискриминант: TypeScript по нему сужает тип блока, поэтому внутри
 * каждой ветки `v-if` доступны только поля этого вида (`text`, `rows`, `items` …).
 * Порядок блоков задаёт контент, а не шаблон, — поэтому один `v-for` с цепочкой
 * `v-if`, а не отдельные списки по типам.
 *
 * `prose` — класс плагина @tailwindcss/typography: он даёт оформление абзацев,
 * списков и таблиц. Свои отступы у секции уже есть (`gap-4`), поэтому внутренние
 * `prose-*:my-0` их убирают, чтобы не было двойных пробелов.
 */
const props = defineProps<{
  section: RulesSectionContent
  /** Адреса для блока ссылок: `{ telegram, video, repo }`. */
  links: Record<RulesLinkKey, string>
}>()

const { t } = useLocale()

const PROSE =
  'prose max-w-none prose-p:my-0 prose-ul:my-0 prose-ol:my-0 prose-li:my-1 prose-table:my-0 prose-a:text-brand-purple'

/** Скрывает ссылку, пока её адреса нет (GitHub задаётся в runtimeConfig). */
function visibleLinks(items: Array<{ key: RulesLinkKey; label: string }>) {
  return items.filter((item) => Boolean(props.links[item.key]))
}
</script>

<template>
  <section :id="section.id" class="scroll-mt-24">
    <h2 class="text-h2">{{ section.title }}</h2>

    <div class="mt-4 flex flex-col gap-4">
      <template v-for="(block, index) in section.blocks" :key="index">
        <div v-if="block.kind === 'paragraph'" :class="PROSE">
          <p>{{ block.text }}</p>
        </div>

        <div
          v-else-if="block.kind === 'formula'"
          class="rounded-inner border border-border bg-surface-muted px-4 py-3"
        >
          <p class="text-h3 tabular-nums">{{ block.text }}</p>
          <p v-if="block.note" class="mt-1 text-small text-text-muted">{{ block.note }}</p>
        </div>

        <div v-else-if="block.kind === 'list'" :class="PROSE">
          <component :is="block.ordered ? 'ol' : 'ul'">
            <li v-for="item in block.items" :key="item">{{ item }}</li>
          </component>
        </div>

        <div v-else-if="block.kind === 'table'" class="overflow-x-auto">
          <div :class="PROSE">
            <table class="w-full text-left">
              <caption class="pb-2 text-left text-small text-text-muted">
                {{ block.caption }}
              </caption>
              <thead>
                <tr>
                  <th v-for="cell in block.head" :key="cell" scope="col">{{ cell }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in block.rows" :key="row[0]">
                  <td v-for="(cell, cellIndex) in row" :key="cellIndex">{{ cell }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <RulesExample
          v-else-if="block.kind === 'example'"
          :title="block.title"
          :formula="block.formula"
          :note="block.note"
        />

        <p v-else-if="block.kind === 'disclaimer'" class="text-small text-text-muted">
          {{ t('footer.disclaimer') }}
        </p>

        <ul
          v-else-if="block.kind === 'links'"
          class="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-x-6"
        >
          <li v-for="item in visibleLinks(block.items)" :key="item.key">
            <a
              :href="links[item.key]"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex min-h-11 items-center gap-1 text-body font-medium text-brand-purple transition-colors hover:text-brand-purple-dark"
            >
              {{ item.label }}
              <Icon name="lucide:arrow-up-right" class="size-4" aria-hidden="true" />
              <span class="sr-only">({{ t('common.newTab') }})</span>
            </a>
          </li>
        </ul>
      </template>
    </div>
  </section>
</template>
