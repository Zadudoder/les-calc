<script setup lang="ts">
import { computed, ref } from 'vue'

/**
 * Шапка: логотип + подпись, навигация, тема, язык, бургер.
 * Sticky, высота 64 px на мобилке и 72 px с 1024 px (план 3.2).
 *
 * На мобилке (§3.7) остаются логотип, тема, язык и бургер: подпись «Калькулятор
 * отрядов» скрыта визуально, но остаётся в дереве доступности, поэтому у ссылки
 * на главную всегда есть имя. Меню уезжает в правую панель `AppDrawer`.
 *
 * `aria-controls` у бургера появляется только пока панель в DOM: ссылка на
 * несуществующий id — ошибка axe, а панель создаётся при открытии.
 * `pt-[env(safe-area-inset-top)]` — чтобы в `viewport-fit=cover` логотип не уезжал
 * под вырез iPhone; на остальных устройствах значение равно нулю.
 */
const { t, localePath } = useLocale()
const route = useRoute()

const isDrawerOpen = ref(false)

const NAV = [
  { key: 'nav.rules', path: '/rules' },
  { key: 'nav.calc', path: '/calc' },
] as const

const links = computed(() => NAV.map((item) => ({ label: t(item.key), to: localePath(item.path) })))

function isActive(to: string): boolean {
  return route.path === to
}
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-border bg-bg/85 pt-[env(safe-area-inset-top)] backdrop-blur-md">
    <div class="container-page flex h-16 items-center justify-between gap-4 lg:h-[72px]">
      <!-- Бренд. Текст подписи скрыт только визуально и остаётся в дереве доступности,
           поэтому у ссылки всегда есть имя и на мобилке. -->
      <NuxtLink :to="localePath('/')" class="flex min-w-0 shrink-0 items-center justify-center gap-3">
        <AppLogo class="h-8 w-auto" />
        <span class="hidden h-8 w-px bg-border sm:block" aria-hidden="true" />
        <span class="sr-only text-body font-semibold sm:not-sr-only sm:truncate">
          {{ t('header.tagline') }}
        </span>
      </NuxtLink>

      <div class="flex items-center gap-2">
        <nav class="hidden items-center gap-1 lg:flex" :aria-label="t('nav.label')">
          <NuxtLink
            v-for="link in links"
            :key="link.to"
            :to="link.to"
            :aria-current="isActive(link.to) ? 'page' : undefined"
            :class="[
              'rounded-pill px-4 py-2 text-body font-medium transition-colors',
              isActive(link.to)
                ? 'bg-brand-purple-soft text-brand-purple'
                : 'text-text hover:bg-surface-muted',
            ]"
          >
            {{ link.label }}
          </NuxtLink>
        </nav>

        <span class="hidden h-8 w-px bg-border lg:block" aria-hidden="true" />

        <ThemeToggle />
        <LangToggle />

        <BaseIconButton
          class="lg:hidden"
          :label="t('nav.openMenu')"
          :aria-expanded="isDrawerOpen ? 'true' : 'false'"
          :aria-controls="isDrawerOpen ? 'app-drawer' : undefined"
          @click="isDrawerOpen = true"
        >
          <Icon name="lucide:menu" class="size-6" aria-hidden="true" />
        </BaseIconButton>
      </div>
    </div>

    <!-- Меню на мобилке: те же разделы, но в правой панели. -->
    <AppDrawer :open="isDrawerOpen" :title="t('nav.menu')" panel-id="app-drawer" @close="isDrawerOpen = false">
      <nav :aria-label="t('nav.label')">
        <ul class="flex flex-col gap-1">
          <li v-for="link in links" :key="link.to">
            <NuxtLink
              :to="link.to"
              :aria-current="isActive(link.to) ? 'page' : undefined"
              :class="[
                'flex min-h-11 items-center rounded-field px-3 text-body font-medium transition-colors',
                isActive(link.to)
                  ? 'bg-brand-purple-soft text-brand-purple'
                  : 'text-text hover:bg-surface-muted',
              ]"
              @click="isDrawerOpen = false"
            >
              {{ link.label }}
            </NuxtLink>
          </li>
        </ul>
      </nav>
    </AppDrawer>
  </header>
</template>
