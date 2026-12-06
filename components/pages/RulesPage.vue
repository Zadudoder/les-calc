<script setup lang="ts">
import { computed } from 'vue'
import { rulesEn } from '~/locales/rules.en'
import { rulesRu } from '~/locales/rules.ru'
import type { RulesContent, RulesLinkKey } from '~/locales/rules.ru'

/**
 * Общий контент страницы правил для RU и EN.
 *
 * Текст — не разметка, а данные (`locales/rules.*.ts`): страница только выбирает
 * нужный язык и раскладывает блоки. Адреса ссылок живут в компоненте, потому что
 * GitHub включается только когда задан `runtimeConfig.public.repoUrl`.
 */
const { t, locale } = useLocale()

const content = computed<RulesContent>(() => (locale.value === 'ru' ? rulesRu : rulesEn))

const VIDEO_URL = 'https://youtu.be/va7BzH8Q6i0?si=GbKN9Xuayp0N-czF'

const LINKS: Record<RulesLinkKey, string> = {
  // Ссылки блока «Ссылки»: Telegram, видео, GitHub (пока URL не задан — пункт скрыт).
  telegram: 'https://t.me/Zadudoder',
  video: VIDEO_URL,
  repo: String(useRuntimeConfig().public.repoUrl ?? ''),
  // Источники данных для блока «Дополнение и реализация».
  yattaCharacters: 'https://gi.yatta.moe/ru/archive/avatar',
  yattaWeapons: 'https://gi.yatta.moe/ru/archive/weapon',
  ambr: 'https://ambr.top',
  enka: 'https://github.com/EnkaNetwork/API-docs',
}
</script>

<template>
  <div class="container-page py-12 lg:py-16">
    <header class="mx-auto max-w-3xl text-center">
      <h1 class="text-h1-mobile text-balance md:text-h1">{{ content.h1 }}</h1>
      <p class="mt-3 text-small text-text-muted">{{ content.footnote }}</p>

      <a
        :href="VIDEO_URL"
        target="_blank"
        rel="noopener noreferrer"
        class="mt-6 inline-flex min-h-11 items-center justify-center rounded-pill bg-brand-purple px-6 text-button text-on-brand transition-colors hover:bg-brand-purple-dark"
      >
        {{ t('rules.video') }}
        <span class="sr-only">({{ t('common.newTab') }})</span>
      </a>
    </header>

    <div class="mx-auto mt-10 flex max-w-3xl flex-col gap-10 lg:mt-14 lg:gap-12">
      <RulesSection
        v-for="section in content.sections"
        :key="section.id"
        :section="section"
        :links="LINKS"
      />
    </div>
  </div>
</template>
