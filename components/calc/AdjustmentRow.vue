<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { formatQuarters } from '~/utils/format'
import {
  ADJUSTMENT_STEP_QUARTERS,
  MAX_ADJUSTMENT_QUARTERS,
  MAX_REASON_LENGTH,
  MIN_ADJUSTMENT_QUARTERS
} from '~/utils/constants'
import { countCodePoints, normalizeReason } from '~/utils/validation'

/**
 * Строка «Учесть» (шаги 5–6, §3.6.7): степпер значения, причина и удаление.
 *
 * Значение хранится в четвертях (`−28..−1`), а показывается как `−7…−0,25`.
 * Ввод свободный: на blur значение разбирается, обрезается по границам, а `0`
 * и пустое поле удаляют строку — так же, как в каноне. Причина обрезается
 * по краям там же: в сохранении и коде она уже без пробелов.
 */
const props = defineProps<{ quarters: number; reason: string }>()

const emit = defineEmits<{
  'update:quarters': [value: number]
  'update:reason': [value: string]
  remove: []
}>()

const { t, locale } = useLocale()

const MIN = MIN_ADJUSTMENT_QUARTERS
const MAX = MAX_ADJUSTMENT_QUARTERS
const STEP = ADJUSTMENT_STEP_QUARTERS

const text = ref(formatQuarters(props.quarters, locale.value))
const editing = ref(false)

// Пока пользователь печатает, внешние изменения (undo, пересчёт) не перебивают ввод.
watch(
  () => props.quarters,
  (value) => {
    if (!editing.value) text.value = formatQuarters(value, locale.value)
  }
)

watch(locale, () => {
  if (!editing.value) text.value = formatQuarters(props.quarters, locale.value)
})

const reasonCount = computed(() => countCodePoints(props.reason))

function clampQuarters(value: number): number {
  return Math.min(Math.max(value, MIN), MAX)
}

/** `−1`, `−0,25`, `-0.5`, `−7` → четверти. `null` — не число. */
function parseQuarters(value: string): number | null {
  const normalized = value.replace(/[−–—]/g, '-').replace(',', '.').trim()
  if (normalized === '' || normalized === '-' || normalized === '.') return null
  const number = Number(normalized)
  if (!Number.isFinite(number)) return null
  return Math.round(number * 4)
}

function commit(): void {
  editing.value = false
  const parsed = parseQuarters(text.value)

  // Пустое значение или ноль — строку не держим: она ничего не меняет.
  if (parsed === null || parsed === 0) {
    emit('remove')
    return
  }

  const clamped = clampQuarters(parsed)
  text.value = formatQuarters(clamped, locale.value)
  emit('update:quarters', clamped)
}

function step(delta: number): void {
  const next = clampQuarters(props.quarters + delta)
  text.value = formatQuarters(next, locale.value)
  emit('update:quarters', next)
}

function onFocus(): void {
  editing.value = true
}

function onInput(event: Event): void {
  text.value = (event.target as HTMLInputElement).value
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'ArrowUp') {
    event.preventDefault()
    step(STEP)
  } else if (event.key === 'ArrowDown') {
    event.preventDefault()
    step(-STEP)
  } else if (event.key === 'Enter') {
    ;(event.target as HTMLInputElement).blur()
  }
}

/** Причина: храним не больше 32 code points — эмодзи и кириллица считаются одинаково. */
function onReasonInput(event: Event): void {
  const input = event.target as HTMLInputElement
  const value = Array.from(input.value).slice(0, MAX_REASON_LENGTH).join('')
  input.value = value
  emit('update:reason', value)
}

/** На blur причина обрезается по краям (§3.6.7): в сохранении и коде она уже без пробелов. */
function onReasonBlur(): void {
  const trimmed = normalizeReason(props.reason)
  if (trimmed !== props.reason) emit('update:reason', trimmed)
}
</script>

<template>
  <li class="flex flex-wrap items-start gap-2">
    <div class="flex items-center rounded-field border border-border bg-surface-muted">
      <button
        type="button"
        class="inline-flex size-11 items-center justify-center rounded-field text-text-muted transition-colors hover:text-text disabled:cursor-not-allowed disabled:opacity-40"
        :aria-label="t('conditions.decrease')"
        :title="t('conditions.decrease')"
        :disabled="quarters <= MIN"
        @click="step(-STEP)"
      >
        <Icon name="lucide:minus" class="size-4" aria-hidden="true" />
      </button>

      <label class="relative">
        <span class="sr-only">{{ t('conditions.value') }}</span>
        <input
          :value="text"
          type="text"
          inputmode="decimal"
          autocomplete="off"
          class="w-16 bg-transparent py-2 text-center text-small tabular-nums text-text"
          @focus="onFocus"
          @input="onInput"
          @blur="commit"
          @keydown="onKeydown"
        />
      </label>

      <button
        type="button"
        class="inline-flex size-11 items-center justify-center rounded-field text-text-muted transition-colors hover:text-text disabled:cursor-not-allowed disabled:opacity-40"
        :aria-label="t('conditions.increase')"
        :title="t('conditions.increase')"
        :disabled="quarters >= MAX"
        @click="step(STEP)"
      >
        <Icon name="lucide:plus" class="size-4" aria-hidden="true" />
      </button>
    </div>

    <div class="min-w-44 flex-1">
      <label class="block">
        <span class="sr-only">{{ t('conditions.reason') }}</span>
        <input
          :value="reason"
          type="text"
          autocomplete="off"
          class="field"
          :placeholder="t('conditions.reasonPlaceholder')"
          @input="onReasonInput"
          @blur="onReasonBlur"
        />
      </label>
      <p class="mt-0.5 text-right text-caption text-text-muted">
        {{ t('conditions.counter', { n: reasonCount }) }}
      </p>
    </div>

    <BaseIconButton :label="t('conditions.remove')" @click="emit('remove')">
      <Icon name="lucide:trash" class="size-5" aria-hidden="true" />
    </BaseIconButton>
  </li>
</template>
