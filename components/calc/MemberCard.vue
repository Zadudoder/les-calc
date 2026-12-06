<script setup lang="ts">
import { computed } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import type { TeamSlot } from '~/types/les'
import type { TargetField } from '~/utils/target'
import { LEVELS, REFINEMENTS } from '~/utils/constants'
import { useCalculator } from '~/composables/useCalculator'
import { useCatalog } from '~/composables/useCatalog'
import { MOBILE_LAYOUT_QUERY, useCatalogDrawer } from '~/composables/useCatalogDrawer'
import { useData } from '~/composables/useData'
import { useSquads } from '~/composables/useSquads'
import { useTarget } from '~/composables/useTarget'
import { useToast } from '~/composables/useToast'

/**
 * Карточка участника (шаг 5, §3.6.6): два кликабельных поля — персонаж и оружие.
 *
 * Каждое поле — это кнопка-оверлей на всю площадь плюс содержимое поверх неё:
 * так у поля ровно один таб-стоп, а селекты внутри остаются отдельными элементами
 * (вложенные кнопки в кнопку недопустимы). Активное поле подсвечивается жёлтым.
 *
 * С шага 8 на мобилке тап по полю открывает каталог в правой панели (§3.7),
 * а на десктопе — разворачивает и прокручивает к нему страницу. Пока панель
 * открыта, её id существует в DOM, поэтому `aria-controls`/`aria-expanded`
 * у кнопок-полей ссылаются на реальный элемент (иначе axe ругается на idref).
 */
const props = defineProps<{
  squadId: string
  slotIndex: number
  slot: TeamSlot
}>()

const { characterIndex, weaponIndex } = useData()
const { updateSlot } = useSquads()
const { isActive, selectTarget, clearTarget } = useTarget()
const { expandCatalog } = useCatalog()
const { isOpen: drawerOpen, open: openDrawer } = useCatalogDrawer()
const { slotBreakdown } = useCalculator()
const { push } = useToast()
const { t, locale } = useLocale()

/** Раскладка до 1024 px: каталог показывается в панели, а не в странице. */
const isMobile = useMediaQuery(MOBILE_LAYOUT_QUERY)

/**
 * `aria-expanded` поля-кнопки: пока панель каталога открыта, поле сообщает,
 * открыт ли в ней именно его слот. Закрыта панель — атрибута нет: ссылаться
 * на отсутствующий в DOM id нельзя (ошибка `aria-valid-attr-value`).
 */
function ariaExpanded(field: TargetField): 'true' | 'false' | undefined {
  if (!drawerOpen.value) return undefined
  return isActive(props.squadId, props.slotIndex, field) ? 'true' : 'false'
}

const character = computed(() =>
  props.slot.charId === null ? null : characterIndex.get(props.slot.charId) ?? null
)
const weapon = computed(() => (props.slot.weaponId === null ? null : weaponIndex.get(props.slot.weaponId) ?? null))

const name = computed(() => character.value?.name[locale.value] ?? '')
const weaponName = computed(() => weapon.value?.name[locale.value] ?? '')

const breakdown = computed(() => slotBreakdown(props.slot))

const constellationOptions = computed(() => {
  const max = character.value?.maxConstellation ?? 0
  return Array.from({ length: max + 1 }, (_, value) => ({ value, label: `C${value}` }))
})

const levelOptions = LEVELS.map((value) => ({ value, label: String(value) }))
const refinementOptions = REFINEMENTS.map((value) => ({ value, label: `R${value}` }))

const constellationDisabled = computed(() => character.value === null || character.value.maxConstellation === 0)
const levelDisabled = computed(() => character.value === null)
const refinementDisabled = computed(() => weapon.value === null)

function onConstellation(value: number): void {
  updateSlot(props.squadId, props.slotIndex, { constellation: value })
}

function onLevel(value: number): void {
  updateSlot(props.squadId, props.slotIndex, { level: value as TeamSlot['level'] })
}

function onRefinement(value: number): void {
  updateSlot(props.squadId, props.slotIndex, { refinement: value as TeamSlot['refinement'] })
}

function choose(field: TargetField): void {
  if (isActive(props.squadId, props.slotIndex, field)) {
    clearTarget()
    return
  }
  selectTarget(props.squadId, props.slotIndex, field)

  if (!import.meta.client) return

  // Мобилка: каталог открывается в правой панели, страница остаётся на месте.
  if (isMobile.value) {
    openDrawer()
    return
  }

  // Десктоп: каталог всегда выше отрядов, поэтому прокручиваем к нему —
  // если каталог был свёрнут глазом, он ещё и разворачивается.
  expandCatalog()
  document.getElementById('catalog')?.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    block: 'start'
  })
}

/** Очистка персонажа снимает и оружие: ствол без владельца в отряде не нужен. */
function clearCharacter(): void {
  if (character.value === null) return
  const snapshot: TeamSlot = { ...props.slot }
  updateSlot(props.squadId, props.slotIndex, { charId: null, constellation: 0, weaponId: null, refinement: 1 })
  push('info', t('slot.characterRemoved', { name: name.value }), {
    action: {
      label: t('common.undo'),
      // Если слот уже заняли заново, «Отменить» не должно затирать новый выбор.
      onClick: () => {
        if (props.slot.charId === null) updateSlot(props.squadId, props.slotIndex, snapshot)
      }
    }
  })
}

function clearWeapon(): void {
  if (weapon.value === null) return
  const snapshot: TeamSlot = { ...props.slot }
  updateSlot(props.squadId, props.slotIndex, { weaponId: null, refinement: 1 })
  push('info', t('slot.weaponRemoved', { name: weaponName.value }), {
    action: {
      label: t('common.undo'),
      onClick: () => {
        if (props.slot.weaponId === null) updateSlot(props.squadId, props.slotIndex, snapshot)
      }
    }
  })
}
</script>

<template>
  <div class="group relative">
    <!-- Поле «персонаж» -->
    <div :class="['slot-box', isActive(squadId, slotIndex, 'character') ? 'slot-box-active' : '']">
      <button type="button" class="absolute inset-0 z-0 rounded-inner" :aria-label="character
          ? t('slot.chooseCharacterNamed', { name })
          : `${t('slot.chooseCharacter')}: ${t('slot.slotN', { n: slotIndex + 1 })}`
        " :title="character ? name : t('slot.character')" :aria-expanded="ariaExpanded('character')"
        :aria-controls="drawerOpen ? 'catalog-drawer' : undefined" @click="choose('character')"></button>

      <div class="pointer-events-none relative z-[1] flex items-start gap-2">
        <img v-if="character" :src="character.icon" alt="" width="64" height="64" loading="lazy" decoding="async"
          class="size-14 shrink-0 rounded-field object-cover" />
        <span v-else
          class="grid size-14 shrink-0 place-items-center rounded-field border border-border bg-surface text-text-muted"
          aria-hidden="true">
          <Icon name="lucide:plus" class="size-5" />
        </span>

        <div class="min-w-0 flex-1">
          <div class="flex min-w-0 items-center gap-1.5 pr-10">
            <ElementIcon v-if="character?.element" :element="character.element" class="shrink-0" />
            <p class="truncate text-small font-semibold">
              {{ character ? name : t('slot.character') }}
            </p>
            <span v-if="isActive(squadId, slotIndex, 'character')"
              class="shrink-0 rounded-pill bg-brand-gold/25 px-1.5 py-0.5 text-caption font-medium text-text">
              {{ t('slot.choosing') }}
            </span>
          </div>

          <div class="pointer-events-auto mt-1 flex gap-1">
            <SlotSelect :label="t('slot.constellation')" :model-value="slot.constellation"
              :options="constellationOptions" :disabled="constellationDisabled" class="w-16"
              @update:model-value="onConstellation" />
            <SlotSelect :label="t('slot.level')" :model-value="slot.level" :options="levelOptions"
              :disabled="levelDisabled" class="w-[4.25rem]" @update:model-value="onLevel" />
          </div>
        </div>
      </div>

      <button v-if="character" type="button" class="clear-btn absolute right-1 top-1 z-20 bg-surface/80"
        :aria-label="t('slot.clearCharacter')" :title="t('slot.clearCharacter')" @click="clearCharacter">
        <Icon name="lucide:x" class="size-4" aria-hidden="true" />
      </button>
    </div>

    <!-- Поле «оружие» -->
    <div :class="['slot-box mt-2', isActive(squadId, slotIndex, 'weapon') ? 'slot-box-active' : '']">
      <button type="button" class="absolute inset-0 z-0 rounded-inner" :aria-label="weapon
          ? t('slot.chooseWeaponNamed', { name: weaponName })
          : `${t('slot.chooseWeapon')}: ${t('slot.slotN', { n: slotIndex + 1 })}`
        " :title="weapon ? weaponName : t('slot.weapon')" :aria-expanded="ariaExpanded('weapon')"
        :aria-controls="drawerOpen ? 'catalog-drawer' : undefined" @click="choose('weapon')"></button>

      <div class="pointer-events-none relative z-[1] flex items-center gap-2">
        <img v-if="weapon" :src="weapon.icon" alt="" width="40" height="40" loading="lazy" decoding="async"
          class="size-10 shrink-0 rounded-field object-contain" />
        <span v-else
          class="grid size-10 shrink-0 place-items-center rounded-field border border-border bg-surface text-text-muted"
          aria-hidden="true">
          <Icon name="lucide:plus" class="size-4" />
        </span>

        <div class="min-w-0 flex-1">
          <div class="flex min-w-0 items-center gap-1.5 pr-10">
            <p class="truncate text-small font-semibold">
              {{ weapon ? weaponName : t('slot.weapon') }}
            </p>
            <span v-if="isActive(squadId, slotIndex, 'weapon')"
              class="shrink-0 rounded-pill bg-brand-gold/25 px-1.5 py-0.5 text-caption font-medium text-text">
              {{ t('slot.choosing') }}
            </span>
          </div>

          <div class="pointer-events-auto mt-1">
            <SlotSelect :label="t('slot.refinement')" :model-value="slot.refinement" :options="refinementOptions"
              :disabled="refinementDisabled" class="w-20" @update:model-value="onRefinement" />
          </div>
        </div>
      </div>

      <button v-if="weapon" type="button" class="clear-btn absolute right-1 top-1 z-20 bg-surface/80"
        :aria-label="t('slot.clearWeapon')" :title="t('slot.clearWeapon')" @click="clearWeapon">
        <Icon name="lucide:x" class="size-4" aria-hidden="true" />
      </button>
    </div>

    <SlotBreakdown :l="breakdown.L" :e="breakdown.E" class="mt-2" />
  </div>
</template>
