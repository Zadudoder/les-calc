<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { useData } from '~/composables/useData'
import { useSquads } from '~/composables/useSquads'
import { useTarget } from '~/composables/useTarget'
import { MOBILE_LAYOUT_QUERY } from '~/composables/useCatalogDrawer'

/**
 * Страница калькулятора (шаги 5–8): поле кода, каталог с фильтрами и список отрядов.
 *
 * `useSquads` создаёт пустой отряд ещё в setup (первый визит, §3.6.1), а сохранение
 * читается в `onMounted`: так до первой отрисовки виден пустой каркас, а не чужие
 * отряды, и не бывает hydration mismatch (§7.8). Там же включается автосохранение.
 *
 * Отложенная запись (300 мс) дописывается в `onBeforeUnmount`: при переходе на другую
 * страницу таймер уже не сработает, и последняя правка пропала бы.
 *
 * Раскладка каталога переключается по медиазапросу, а не CSS-скрытием: с шага 8
 * на мобилке каталог живёт в правой панели (`CatalogDrawer`), и если бы обе копии
 * были в DOM одновременно, у них совпали бы `id` (`catalog-content`, `filters-body`),
 * а `aria-controls` ссылался бы в неизвестно какую из них. Страница `/calc` рендерится
 * только на клиенте (`routeRules` в `nuxt.config.ts`), поэтому расхождений с SSR нет.
 */
const { t } = useLocale()
const { countsMatch, characters, weapons } = useData()
const { squads, load, flush, startAutosave } = useSquads()
const { target, selectTarget, clearTarget } = useTarget()

/** Глаз в шапке фильтров скрывает всю плашку каталога — сетку в том числе. */
const { collapsed: catalogCollapsed } = useCatalog()

/** До 1024 px — мобильная/планшетная раскладка (§3.7): каталог в панели. */
const isMobileLayout = useMediaQuery(MOBILE_LAYOUT_QUERY)

let stopAutosave: (() => void) | null = null

onMounted(() => {
  load()

  // Цель могла указывать на отряд, которого в сохранении нет (или отрядов не осталось).
  const known = target.value !== null && squads.value.some((squad) => squad.id === target.value?.squadId)
  if (!known) {
    const first = squads.value[0]
    if (first) selectTarget(first.id, 0, 'character')
    else clearTarget()
  }

  stopAutosave = startAutosave()
})

onBeforeUnmount(() => {
  stopAutosave?.()
  stopAutosave = null
  flush()
})
</script>

<template>
  <div class="container-page py-8 lg:py-12">
    <header class="mx-auto max-w-2xl text-center">
      <h1 class="text-h1-mobile text-balance md:text-h1">{{ t('page.calc.title') }}</h1>
      <p class="mx-auto mt-3 max-w-prose text-small text-text-muted">{{ t('page.calc.lead') }}</p>

      <CodeImport class="mt-6" />
    </header>

    <p
      v-if="!countsMatch"
      class="mt-6 rounded-field border border-danger/40 bg-danger/10 px-4 py-3 text-small text-danger"
      role="status"
    >
      {{ t('calc.dataWarning', { characters: characters.length, weapons: weapons.length }) }}
    </p>

    <!-- Десктоп: каталог стоит в странице, как раньше. -->
    <section v-if="!isMobileLayout" id="catalog" class="mt-8 scroll-mt-20">
      <BaseCard :padded="false">
        <FilterPanel />
        <div v-show="!catalogCollapsed" id="catalog-content">
          <CatalogGrid />
        </div>
      </BaseCard>
    </section>

    <!-- Мобилка: тот же каталог, но в правой панели (§3.7). -->
    <CatalogDrawer v-else />

    <SquadList class="mt-8" />
  </div>
</template>
