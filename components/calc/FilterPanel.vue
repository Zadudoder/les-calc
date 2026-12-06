<script setup lang="ts">
import { onClickOutside } from '@vueuse/core'
import { computed, ref } from 'vue'
import { ELEMENT_TYPES } from '~/utils/constants'
import { ELEMENT_KEYS } from '~/utils/labels'
import { isAllElements } from '~/utils/catalog'

/**
 * Панель «Фильтры» (в макете называлась «Сортировка»): дата, режим, редкость,
 * стихия и поиск (шаг 5, §3.6.3).
 *
 * Свёрнутость живёт в `useCatalog()`: глаз сворачивает не только фильтры,
 * но и всю карточку каталога вместе с сеткой персонажей. Состояние `collapsed`
 * запоминается в `localStorage` под ключом `les:filters-collapsed`.
 * Глаз — `aria-expanded`/`aria-controls`, поэтому состояние понятно скринридеру.
 *
 * В правой панели на мобилке (шаг 8) панель фильтров не сворачивается
 * (`:collapsible="false"`): панель и так открыта ради каталога, а второй способ
 * закрыть его сбивал бы с толку. Тогда же `aria-controls`-ссылок нет — в панели
 * нет элемента `catalog-content`, на который они указывали бы.
 */
const props = withDefaults(defineProps<{ collapsible?: boolean }>(), { collapsible: true })

const {
  mode,
  rarity,
  elements,
  dateOrder,
  collapsed,
  searchInput,
  foundCount,
  hasActiveFilters,
  toggleRarity,
  toggleElement,
  toggleAllElements,
  toggleDateOrder,
  toggleCollapsed,
  setSearch,
  resetFilters
} = useCatalog()

/**
 * Тело видно, если панель не сворачивается вообще (в правой панели) или
 * пользователь её не свернул глазом.
 */
const bodyVisible = computed(() => !props.collapsible || !collapsed.value)

const { setMode } = useTarget()
const { t } = useLocale()

const MODES = [
  { value: 'character', key: 'catalog.character', icon: 'lucide:users' },
  { value: 'weapon', key: 'catalog.weapon', icon: 'lucide:sword' }
] as const

const RARITY_VALUES = [4, 5] as const
const RARITY_VALUES_WITH_3 = [3, 4, 5] as const

const rarityValues = computed(() => (mode.value === 'weapon' ? RARITY_VALUES_WITH_3 : RARITY_VALUES))

/** Цвет звезды: 5★ золотая, 4★ фиолетовая, 3★ нейтральная (design.md §7.6). */
const RARITY_STAR_CLASS: Record<number, string> = {
  3: 'text-text-muted',
  4: 'text-e',
  5: 'text-brand-gold'
}

// --- Дропдаун стихий ---
const elementsOpen = ref(false)
const elementsRoot = ref<HTMLElement | null>(null)

onClickOutside(elementsRoot, () => {
  elementsOpen.value = false
})

const allElements = computed(() => isAllElements(elements.value))

// --- Обработчики полей ---
function onSearch(event: Event): void {
  setSearch((event.target as HTMLInputElement).value)
}
</script>

<template>
  <div>
    <div class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3">
      <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h2 class="text-h3">{{ t('catalog.panel') }}</h2>
        <!-- Счётчик — живой регион: после смены фильтра скринридер слышит новое число. -->
        <p class="text-small text-text-muted" aria-live="polite">
          {{ t('catalog.found', { n: foundCount }) }}
        </p>
      </div>

      <BaseIconButton
        v-if="collapsible"
        :label="collapsed ? t('catalog.showFilters') : t('catalog.hideFilters')"
        :aria-expanded="collapsed ? 'false' : 'true'"
        aria-controls="filters-body catalog-content"
        @click="toggleCollapsed"
      >
        <Icon v-if="collapsed" name="lucide:eye-off" class="size-5" aria-hidden="true" />
        <Icon v-else name="lucide:eye" class="size-5" aria-hidden="true" />
      </BaseIconButton>
    </div>

    <div v-show="bodyVisible" id="filters-body" class="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 pb-4">
      <!-- Дата выхода — не фильтр, а порядок: стрелка вниз = новые сверху (по умолчанию). -->
      <button
        v-if="mode === 'character'"
        type="button"
        class="field flex min-h-11 w-auto items-center gap-2 !py-0 text-small lg:min-h-9"
        :aria-label="dateOrder === 'newest' ? t('catalog.dateSortNewest') : t('catalog.dateSortOldest')"
        :title="t('catalog.dateSortSwitch')"
        @click="toggleDateOrder"
      >
        <Icon name="lucide:calendar" class="size-4 shrink-0 text-text-muted" aria-hidden="true" />
        <span>{{ t('catalog.release') }}</span>
        <Icon
          :name="dateOrder === 'newest' ? 'lucide:arrow-down' : 'lucide:arrow-up'"
          class="size-4 shrink-0 text-text-muted"
          aria-hidden="true"
        />
      </button>

      <!-- Режим каталога: активен ровно один, поэтому aria-pressed, а не radio. -->
      <div
        class="inline-flex rounded-pill border border-border bg-surface p-0.5"
        role="group"
        :aria-label="t('catalog.mode')"
      >
        <button
          v-for="item in MODES"
          :key="item.value"
          type="button"
          :aria-pressed="mode === item.value"
          :class="[
            'inline-flex min-h-11 items-center gap-1.5 rounded-pill px-3 text-small transition-colors lg:min-h-9',
            mode === item.value ? 'bg-brand-purple-soft text-brand-purple' : 'text-text-muted hover:text-text',
          ]"
          @click="setMode(item.value)"
        >
          <Icon :name="item.icon" class="size-4" aria-hidden="true" />
          {{ t(item.key) }}
        </button>
      </div>

      <!-- Редкость: ★3 появляется только в режиме оружия и по умолчанию выключена. -->
      <div class="flex items-center gap-1" role="group" :aria-label="t('catalog.rarity')">
        <button
          v-for="value in rarityValues"
          :key="value"
          type="button"
          :aria-pressed="rarity.includes(value)"
          :aria-label="t('catalog.rarityToggle', { n: value })"
          :class="[
            'inline-flex min-h-11 items-center gap-0.5 rounded-pill border px-2.5 text-small tabular-nums transition-colors lg:min-h-9',
            rarity.includes(value)
              ? 'border-brand-purple bg-brand-purple-soft text-text'
              : 'border-border text-text-muted hover:text-text',
          ]"
          @click="toggleRarity(value)"
        >
          <span :class="RARITY_STAR_CLASS[value]" aria-hidden="true">★</span>
          <span>{{ value }}</span>
        </button>
      </div>

      <!-- Стихия: мультивыбор в дропдауне с иконками. Только в режиме персонажей. -->
      <div v-if="mode === 'character'" ref="elementsRoot" class="relative">
        <button
          type="button"
          class="field flex min-h-11 items-center justify-between gap-2 !py-0 text-small lg:min-h-9"
          :aria-expanded="elementsOpen ? 'true' : 'false'"
          aria-controls="elements-panel"
          @click="elementsOpen = !elementsOpen"
          @keydown.esc="elementsOpen = false"
        >
          <span class="flex min-w-0 items-center gap-2">
            <Icon name="lucide:sparkles" class="size-4 shrink-0 text-text-muted" aria-hidden="true" />
            <span class="truncate">{{ t('catalog.element') }}</span>
          </span>
          <Icon name="lucide:chevron-down" class="size-4 shrink-0 text-text-muted" aria-hidden="true" />
        </button>

        <div
          v-show="elementsOpen"
          id="elements-panel"
          class="absolute left-0 top-full z-30 mt-1 w-60 rounded-field border border-border bg-surface p-2 shadow-soft"
          @keydown.esc="elementsOpen = false"
        >
          <label
            class="flex min-h-11 cursor-pointer items-center gap-2 rounded-field px-2 py-1.5 text-small hover:bg-surface-muted lg:min-h-0"
          >
            <input type="checkbox" :checked="allElements" @change="toggleAllElements" />
            {{ t('catalog.allElements') }}
          </label>

          <hr class="my-1 border-border" />

          <label
            v-for="element in ELEMENT_TYPES"
            :key="element"
            class="flex min-h-11 cursor-pointer items-center gap-2 rounded-field px-2 py-1.5 text-small hover:bg-surface-muted lg:min-h-0"
          >
            <input type="checkbox" :checked="elements.includes(element)" @change="toggleElement(element)" />
            <ElementIcon :element="element" />
            {{ t(ELEMENT_KEYS[element]) }}
          </label>
        </div>
      </div>

      <!-- Поиск: debounce 150 мс внутри `useCatalog`, поле реагирует сразу. -->
      <label class="relative min-w-48 flex-1">
        <span class="sr-only">{{ t('catalog.search') }}</span>
        <Icon
          name="lucide:search"
          class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-muted"
          aria-hidden="true"
        />
        <input
          type="text"
          class="field pl-9"
          :class="searchInput !== '' ? 'pr-10' : ''"
          :value="searchInput"
          :placeholder="t('catalog.search')"
          @input="onSearch"
        />
        <button
          v-if="searchInput !== ''"
          type="button"
          class="clear-btn absolute right-1.5 top-1/2 -translate-y-1/2 opacity-100"
          :aria-label="t('catalog.clearSearch')"
          :title="t('catalog.clearSearch')"
          @click="setSearch('')"
        >
          <Icon name="lucide:x" class="size-4" aria-hidden="true" />
        </button>
      </label>

      <BaseButton v-if="hasActiveFilters" variant="secondary" @click="resetFilters">
        {{ t('catalog.resetFilters') }}
      </BaseButton>
    </div>
  </div>
</template>
