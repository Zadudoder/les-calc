<script setup lang="ts">
import { computed } from 'vue'
import type { Squad } from '~/types/les'
import { MAX_ADJUSTMENTS } from '~/utils/constants'

/**
 * Блок «Учесть» (шаг 5, §3.6.7): заголовок с «+», строки и подсказка.
 *
 * Условия не входят в L/E по слотам и не распределяются по ним — они только
 * уменьшают итог отряда. Сумма считается в `useCalculator` и показывается в шапке.
 */
const props = defineProps<{ squad: Squad }>()

const { addAdjustment, updateAdjustment, removeAdjustment } = useSquads()
const { t } = useLocale()

const atLimit = computed(() => props.squad.adjustments.length >= MAX_ADJUSTMENTS)
</script>

<template>
  <div class="mt-5">
    <div class="flex items-center gap-3">
      <h3 class="text-h3">{{ t('squad.conditions') }}</h3>

      <button
        type="button"
        :disabled="atLimit"
        :aria-label="t('conditions.add')"
        :title="atLimit ? t('conditions.limit') : t('conditions.add')"
        class="inline-flex size-11 items-center justify-center rounded-pill bg-brand-purple-soft text-brand-purple transition-colors hover:bg-brand-purple/15 disabled:cursor-not-allowed disabled:opacity-40"
        @click="addAdjustment(squad.id)"
      >
        <Icon name="lucide:plus" class="size-5" aria-hidden="true" />
      </button>
    </div>

    <ul v-if="squad.adjustments.length > 0" class="mt-3 flex flex-col gap-2">
      <AdjustmentRow
        v-for="(adjustment, index) in squad.adjustments"
        :key="index"
        :quarters="adjustment.quarters"
        :reason="adjustment.reason"
        @update:quarters="updateAdjustment(squad.id, index, { quarters: $event })"
        @update:reason="updateAdjustment(squad.id, index, { reason: $event })"
        @remove="removeAdjustment(squad.id, index)"
      />
    </ul>

    <p class="mt-3 text-caption text-text-muted">{{ t('conditions.hint') }}</p>
  </div>
</template>
