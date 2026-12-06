<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import type { Character, Weapon } from '~/types/les'
import { characterConflict } from '~/utils/validation'
import { scrollToSquad } from '~/utils/scroll'
import { useData } from '~/composables/useData'
import { useSquads } from '~/composables/useSquads'
import { useTarget } from '~/composables/useTarget'
import { useCatalog } from '~/composables/useCatalog'
import { useToast } from '~/composables/useToast'

/**
 * Каталог: липкая строка цели, сетка карточек и вся логика выбора (шаг 5).
 *
 * Канон: step-05-calculator-read.md §3.6.3.
 *  - выбор идёт только в цель; без цели клик по карточке показывает подсказку;
 *  - персонаж → цель на оружие этой же карточки;
 *  - оружие после персонажа → следующий пустой слот (правила — `utils/target.ts`);
 *  - дубликаты и вторая карточка группы — disabled с причиной;
 *  - клавиатура: стрелки, Home/End, Enter/Space, Esc.
 *
 * С шага 8 тот же компонент живёт в правой панели на мобилке (`CatalogDrawer`).
 * Там строка цели не нужна — цель стоит в заголовке панели (`show-target="false"`),
 * а сетка не получает собственной прокрутки: прокручивается тело панели
 * (`inner-scroll="false"`).
 */
const props = withDefaults(
  defineProps<{
    /** Показывать ли липкую строку «Выбираете: …». В панели её роль играет заголовок. */
    showTarget?: boolean
    /** Своя прокрутка с ограничением высоты (страница). В панели прокрутка общая. */
    innerScroll?: boolean
    /**
     * Esc снимает цель (поведение шага 5). В правой панели Esc должен закрывать
     * панель, поэтому там этот обработчик выключен и событие уходит в `BaseModal`.
     */
    escapeClearsTarget?: boolean
  }>(),
  { showTarget: true, innerScroll: true, escapeClearsTarget: true }
)

const { characterIndex, weaponIndex } = useData()
const { updateSlot } = useSquads()
const { target, advanceAfterPick, clearTarget } = useTarget()
const {
  mode,
  filteredCharacters,
  filteredWeapons,
  foundCount,
  targetSquad,
  targetSlot,
  targetCharacter,
  targetLabel,
  resetFilters
} = useCatalog()
const { push } = useToast()
const { t, locale } = useLocale()

// --- Состояние сетки ---
const gridRef = ref<HTMLElement | null>(null)
const rovingIndex = ref(0)

interface CharacterItem {
  character: Character
  disabled: boolean
  already: boolean
  selected: boolean
}

interface WeaponItem {
  weapon: Weapon
  disabled: boolean
  selected: boolean
}

/**
 * Карточки персонажей с состоянием. Конфликт считается с `ignoreSlot` = целевой слот:
 * персонаж, который уже стоит в этом слоте, не «дубликат», а выбранный.
 */
const characterItems = computed<CharacterItem[]>(() => {
  const squad = targetSquad.value
  const current = target.value
  const slot = targetSlot.value

  return filteredCharacters.value.map((character) => {
    const conflict =
      squad === null || current === null
        ? null
        : characterConflict(character.id, squad.slots, characterIndex, current.slotIndex)
    return {
      character,
      disabled: conflict !== null,
      already: conflict !== null,
      selected: slot?.charId === character.id
    }
  })
})

const weaponItems = computed<WeaponItem[]>(() => {
  const character = targetCharacter.value
  const slot = targetSlot.value
  return filteredWeapons.value.map((weapon) => ({
    weapon,
    disabled: character !== null && weapon.type !== character.weaponType,
    selected: slot?.weaponId === weapon.id
  }))
})

const activeItems = computed<readonly { disabled: boolean }[]>(() =>
  mode.value === 'character' ? characterItems.value : weaponItems.value
)

const enabledIndexes = computed(() =>
  activeItems.value.reduce<number[]>((indexes, item, index) => {
    if (!item.disabled) indexes.push(index)
    return indexes
  }, [])
)

/** Единственная карточка с `tabindex=0`: если сохранённая стала disabled — первая доступная. */
const tabbableIndex = computed(() => {
  const indexes = enabledIndexes.value
  if (indexes.length === 0) return -1
  return indexes.includes(rovingIndex.value) ? rovingIndex.value : indexes[0]
})

// Новая выборка (режим, фильтр, поиск) начинается с первой карточки.
watch([mode, foundCount], () => {
  rovingIndex.value = 0
})

// --- Строка цели ---
function scrollToTargetSquad(): void {
  const current = target.value
  if (current === null) return
  scrollToSquad(current.squadId)
}

// --- Выбор ---
function enabledCards(): HTMLButtonElement[] {
  const root = gridRef.value
  if (!root) return []
  return Array.from(root.querySelectorAll<HTMLButtonElement>('[data-catalog-card]')).filter(
    (card) => !card.disabled
  )
}

async function focusAfterPick(): Promise<void> {
  await nextTick()
  rovingIndex.value = 0
  enabledCards()[0]?.focus()
}

async function pickCharacter(character: Character): Promise<void> {
  const current = target.value
  const squad = targetSquad.value
  const slot = targetSlot.value
  if (current === null || squad === null || slot === null) {
    push('info', t('catalog.chooseSlot'))
    return
  }

  const slotIndex = current.slotIndex
  const constellation = Math.min(slot.constellation, character.maxConstellation)
  const previousWeapon = slot.weaponId === null ? null : weaponIndex.get(slot.weaponId) ?? null
  const resetWeapon = previousWeapon !== null && previousWeapon.type !== character.weaponType

  updateSlot(squad.id, slotIndex, {
    charId: character.id,
    constellation,
    ...(resetWeapon ? { weaponId: null } : {})
  })

  if (resetWeapon && previousWeapon !== null) {
    // Без «Отменить»: старое оружие уже не подходит новому персонажу, вернуть его
    // можно только вместе с прежним персонажем — а этого тост не умеет.
    push('info', t('slot.weaponReset', { name: previousWeapon.name[locale.value] }))
  }

  advanceAfterPick(squad.slots)
  await focusAfterPick()
}

async function pickWeapon(weapon: Weapon): Promise<void> {
  const current = target.value
  const squad = targetSquad.value
  const slot = targetSlot.value
  if (current === null || squad === null || slot === null) {
    push('info', t('catalog.chooseSlot'))
    return
  }

  const character = targetCharacter.value
  if (character !== null && weapon.type !== character.weaponType) return

  updateSlot(squad.id, current.slotIndex, { weaponId: weapon.id })
  advanceAfterPick(squad.slots)
  await focusAfterPick()
}

// --- Клавиатура: стрелки по геометрии сетки ---
type Direction = 'left' | 'right' | 'up' | 'down'

const KEY_DIRECTIONS: Record<string, Direction | undefined> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down'
}

function focusInDirection(current: HTMLElement, direction: Direction): void {
  const rect = current.getBoundingClientRect()
  const centerX = rect.left + rect.width / 2
  const centerY = rect.top + rect.height / 2

  let best: HTMLElement | null = null
  let bestScore = Number.POSITIVE_INFINITY

  for (const card of enabledCards()) {
    if (card === current) continue
    const cardRect = card.getBoundingClientRect()
    const dx = cardRect.left + cardRect.width / 2 - centerX
    const dy = cardRect.top + cardRect.height / 2 - centerY

    const inDirection =
      direction === 'left'
        ? dx < -1
        : direction === 'right'
          ? dx > 1
          : direction === 'up'
            ? dy < -1
            : dy > 1
    if (!inDirection) continue

    const horizontal = direction === 'left' || direction === 'right'
    const along = Math.abs(horizontal ? dx : dy)
    const across = Math.abs(horizontal ? dy : dx)
    // Карточка «в той же строке/колонке» важнее просто ближайшей по диагонали.
    const score = along + across * 4

    if (score < bestScore) {
      bestScore = score
      best = card
    }
  }

  best?.focus()
}

function focusEdge(last: boolean): void {
  const cards = enabledCards()
  const card = last ? cards[cards.length - 1] : cards[0]
  card?.focus()
}

function onKeydown(event: KeyboardEvent): void {
  const current = document.activeElement
  if (!(current instanceof HTMLElement) || !current.matches('[data-catalog-card]')) return

  if (event.key === 'Escape') {
    // В панели Esc закрывает панель — этим занимается `BaseModal`, не сетка.
    if (!props.escapeClearsTarget) return
    event.preventDefault()
    clearTarget()
    return
  }

  if (event.key === 'Home' || event.key === 'End') {
    event.preventDefault()
    focusEdge(event.key === 'End')
    return
  }

  const direction = KEY_DIRECTIONS[event.key]
  if (direction === undefined) return

  event.preventDefault()
  focusInDirection(current, direction)
}
</script>

<template>
  <div class="border-t border-border">
    <!-- Липкая строка цели: не уезжает при прокрутке каталога и страницы. -->
    <div
      v-if="showTarget"
      class="sticky top-16 z-20 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-border bg-surface/95 px-4 py-2 backdrop-blur lg:top-[72px]"
    >
      <p v-if="target" class="min-w-0 text-small">
        <span class="text-text-muted">{{ t('catalog.target') }}</span>
        <span class="font-semibold">{{ targetLabel }}</span>
      </p>
      <p v-else class="text-small text-text-muted">{{ t('catalog.noTarget') }}</p>

      <p v-if="mode === 'weapon' && target && !targetCharacter" class="text-caption text-text-muted">
        {{ t('catalog.weaponHint') }}
      </p>

      <BaseButton v-if="target" variant="secondary" @click="scrollToTargetSquad">
        {{ t('catalog.toSquad') }}
      </BaseButton>
    </div>

    <!-- Пусто после фильтров -->
    <div v-if="foundCount === 0" class="px-4 py-12 text-center">
      <p class="text-body font-semibold">{{ t('catalog.empty') }}</p>
      <p class="mt-1 text-small text-text-muted">{{ t('catalog.emptyHint') }}</p>
      <BaseButton class="mt-4" variant="secondary" @click="resetFilters">
        {{ t('catalog.resetFilters') }}
      </BaseButton>
    </div>

    <div
      v-else
      ref="gridRef"
      :class="[
        'grid grid-cols-[repeat(auto-fill,minmax(88px,1fr))] gap-2 p-4',
        innerScroll ? 'md:max-h-[420px] md:overflow-y-auto' : '',
      ]"
      role="group"
      :aria-label="mode === 'character' ? t('catalog.character') : t('catalog.weapon')"
      @keydown="onKeydown"
    >
      <template v-if="mode === 'character'">
        <CharacterCard
          v-for="(item, index) in characterItems"
          :key="item.character.id"
          :character="item.character"
          :selected="item.selected"
          :disabled="item.disabled"
          :already="item.already"
          :tabindex="index === tabbableIndex ? 0 : -1"
          data-catalog-card
          @focus="rovingIndex = index"
          @pick="pickCharacter(item.character)"
        />
      </template>

      <template v-else>
        <WeaponCard
          v-for="(item, index) in weaponItems"
          :key="item.weapon.id"
          :weapon="item.weapon"
          :selected="item.selected"
          :disabled="item.disabled"
          :tabindex="index === tabbableIndex ? 0 : -1"
          data-catalog-card
          @focus="rovingIndex = index"
          @pick="pickWeapon(item.weapon)"
        />
      </template>
    </div>
  </div>
</template>
