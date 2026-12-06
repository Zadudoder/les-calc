<script setup lang="ts">
import { computed, nextTick } from 'vue'
import type { Squad } from '~/types/les'
import { formatQuarters } from '~/utils/format'
import { scrollToSquad } from '~/utils/scroll'
import { useCalculator } from '~/composables/useCalculator'
import { useConfirm } from '~/composables/useConfirm'
import { useSquads } from '~/composables/useSquads'
import { useTarget } from '~/composables/useTarget'
import { useToast } from '~/composables/useToast'

/**
 * Шапка отряда (шаги 5–6, §3.6.5 и §3.6.9): «Отряд №1. LES = 4 (L = 2, E = 3, условия = −1)»
 * и три действия справа — дублировать, очистить, удалить.
 *
 * Условия показываются только когда они есть. Если они «съели» больше стоимости,
 * итог остаётся 0, а рядом появляется предупреждение на разницу — сырой
 * отрицательный итог доступен в подсказке, в основную строку он не попадает.
 *
 * Все три действия необратимы, поэтому идут через `useConfirm` (§3.6.9). После
 * удаления фокус переносится на соседний отряд или на кнопку «+»: кнопка-источник
 * исчезает вместе с карточкой, и возвращать фокус некуда.
 */
const props = defineProps<{ squad: Squad; number: number }>()

const { totals } = useCalculator()
const { squads, duplicate, clear, remove } = useSquads()
const { target, selectTarget, clearTarget } = useTarget()
const { confirm } = useConfirm()
const { push } = useToast()
const { t, locale } = useLocale()

const value = computed(() => totals(props.squad))

const totalText = computed(() => formatQuarters(value.value.total, locale.value))
const lText = computed(() => formatQuarters(value.value.L, locale.value))
const eText = computed(() => formatQuarters(value.value.E, locale.value))
const conditionsText = computed(() => formatQuarters(value.value.conditions, locale.value))

const hasConditions = computed(() => value.value.conditions !== 0)
const excessText = computed(() => formatQuarters(Math.abs(value.value.rawTotal), locale.value))
const rawText = computed(() => formatQuarters(value.value.rawTotal, locale.value))

/**
 * Safari не фокусирует кнопку по клику, и `BaseModal` вернул бы фокус в `body`.
 * Поэтому источник запоминаем явно: ставим фокус на кнопку до открытия диалога.
 */
function focusAction(event: MouseEvent): void {
  if (event.currentTarget instanceof HTMLElement) event.currentTarget.focus()
}

/** Дублировать: копия встаёт после текущего и сразу становится целью (§3.6.9). */
async function onDuplicate(event: MouseEvent): Promise<void> {
  focusAction(event)

  const confirmed = await confirm({
    title: t('squad.confirm.duplicateTitle', { n: props.number }),
    message: t('squad.confirm.duplicateText'),
    confirmLabel: t('squad.confirm.duplicate')
  })
  if (!confirmed) return

  const copy = duplicate(props.squad.id)
  if (copy === null) {
    push('info', t('squad.limit'))
    return
  }

  selectTarget(copy.id, 0, 'character')
  await nextTick()
  scrollToSquad(copy.id)
}

/** Очистить: слоты и условия сбрасываются, номер и id остаются. */
async function onClear(event: MouseEvent): Promise<void> {
  focusAction(event)

  const confirmed = await confirm({
    title: t('squad.confirm.clearTitle', { n: props.number }),
    message: t('squad.confirm.clearText'),
    confirmLabel: t('squad.confirm.clear')
  })
  if (!confirmed) return

  clear(props.squad.id)
  selectTarget(props.squad.id, 0, 'character')
}

/** Удалить: список пересчитывает номера, цель переезжает на соседний отряд. */
async function onDelete(event: MouseEvent): Promise<void> {
  focusAction(event)

  const confirmed = await confirm({
    title: t('squad.confirm.deleteTitle', { n: props.number }),
    message: t('squad.confirm.deleteText'),
    confirmLabel: t('squad.confirm.delete'),
    tone: 'danger'
  })
  if (!confirmed) return

  const index = squads.value.findIndex((squad) => squad.id === props.squad.id)
  const neighbour = squads.value[index + 1] ?? squads.value[index - 1] ?? null

  remove(props.squad.id)

  if (target.value?.squadId === props.squad.id) {
    if (neighbour !== null) selectTarget(neighbour.id, 0, 'character')
    else clearTarget()
  }

  await nextTick()

  // Фокус после удаления: соседний отряд (у него tabindex="-1") или кнопка «+».
  const next = neighbour !== null ? document.getElementById(`squad-${neighbour.id}`) : document.getElementById('squads-add')
  next?.focus({ preventScroll: true })
}
</script>

<template>
  <div class="flex flex-wrap items-start justify-between gap-3">
    <div class="min-w-0">
      <h2 class="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-h3">
        <span>{{ t('squad.title', { n: number }) }}.</span>

        <span>
          LES =
          <span class="tabular-nums">{{ totalText }}</span>
        </span>

        <span class="text-small font-normal text-text-muted">
          (L = <span class="tabular-nums text-l">{{ lText }}</span>, E =
          <span class="tabular-nums text-e">{{ eText }}</span>
          <template v-if="hasConditions">
            , {{ t('squad.conditionsShort') }} =
            <span class="tabular-nums text-conditions">{{ conditionsText }}</span>
          </template>
          )
        </span>
      </h2>

      <p
        v-if="value.rawTotal < 0"
        class="mt-1 text-caption text-danger"
        :title="t('squad.rawTotal', { value: rawText })"
      >
        {{ t('squad.exceeds', { value: excessText }) }}
      </p>
    </div>

    <div class="flex shrink-0 items-center gap-1">
      <BaseIconButton :label="t('squad.duplicate', { n: number })" @click="onDuplicate">
        <Icon name="lucide:copy" class="size-5" aria-hidden="true" />
      </BaseIconButton>
      <BaseIconButton :label="t('squad.clear', { n: number })" @click="onClear">
        <Icon name="lucide:eraser" class="size-5" aria-hidden="true" />
      </BaseIconButton>
      <BaseIconButton :label="t('squad.delete', { n: number })" @click="onDelete">
        <Icon name="lucide:trash-2" class="size-5" aria-hidden="true" />
      </BaseIconButton>
    </div>
  </div>
</template>
