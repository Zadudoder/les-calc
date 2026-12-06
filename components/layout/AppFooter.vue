<script setup lang="ts">
import { computed } from 'vue'
import type { Component } from 'vue'
import TgIcon from '~/assets/svg/tg.svg?component'
import YouIcon from '~/assets/svg/you.svg?component'
import GitIcon from '~/assets/svg/git.svg?component'
import type { MessageKey } from '~/locales/ru'

/**
 * Футер: логотип, дисклеймер, ссылки. 3 колонки → 2 → 1 (план 3.3).
 * Строки «Данные: 7.2 · Yatta» здесь нет — это решение 0.7;
 * атрибуция источника живёт на /rules.
 */
interface FooterLink {
  key: MessageKey
  href: string
  icon: Component
}

const { t } = useLocale()

// Ссылка на GitHub опциональна: пока `repoUrl` не задан (пустая строка
// в runtimeConfig.public), пункт просто не рендерится.
const repoUrl = String(useRuntimeConfig().public.repoUrl ?? '')

const links = computed<FooterLink[]>(() => {
  const items: FooterLink[] = [
    { key: 'footer.telegram', href: 'https://t.me/Zadudoder', icon: TgIcon },
    { key: 'footer.video', href: 'https://youtu.be/va7BzH8Q6i0?si=GbKN9Xuayp0N-czF', icon: YouIcon },
  ]

  if (repoUrl) {
    items.push({ key: 'footer.repo', href: repoUrl, icon: GitIcon })
  }

  return items
})
</script>

<template>
  <footer class="border-t border-border bg-surface">
    <div class="container-page py-12 lg:py-14">
      <div class="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-10 ">
        <div class="flex items-center justify-center">
          <AppLogo class="w-16 h-auto" />
        </div>

        <div class="md:border-l md:border-border md:pl-8 lg:pl-10">
          <h2 class="section-label">{{ t('footer.about') }}</h2>
          <p class="mt-3 max-w-prose text-small text-text-muted">{{ t('footer.disclaimer') }}</p>
        </div>

        <div class="border-t border-border pt-8 md:border-t-0 md:pt-0 lg:border-l lg:border-border lg:pl-10">
          <h2 class="section-label">{{ t('footer.links') }}</h2>
          <ul class="mt-3 flex flex-col gap-1">
            <li v-for="link in links" :key="link.key">
              <a
                :href="link.href"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex min-h-11 items-center gap-2 text-small font-medium text-text transition-colors hover:text-brand-purple"
              >
                <component :is="link.icon" class="size-6" aria-hidden="true" />
                <span>{{ t(link.key) }}</span>
                <span class="sr-only">({{ t('common.newTab') }})</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </footer>
</template>
