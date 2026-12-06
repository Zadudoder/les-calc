<script setup lang="ts">
import { nextTick } from 'vue'
import { scrollToSquad } from '~/utils/scroll'
import { useShareCode } from '~/composables/useShareCode'
import { useSquads } from '~/composables/useSquads'
import { useTarget } from '~/composables/useTarget'
import { useToast } from '~/composables/useToast'

/**
 * Список отрядов (шаги 5–7, §3.6.4 и §3.6.10): заголовок «Отряды», кнопка «+» и карточки.
 *
 * Лимит 10: кнопка получает `aria-disabled`, а не `disabled`, чтобы клик мог
 * показать тост «Достигнут лимит» — так требует §3.6.10. Созданный отряд сразу
 * становится целью (слот 1, «персонаж», §7.4) и прокручивается в поле зрения.
 *
 * `id="squads-add"` нужен `SquadHeader`: после удаления последнего отряда фокус
 * уходит сюда, потому что кнопка-источник исчезла вместе с карточкой.
 *
 * В пустом состоянии две кнопки: «Добавить отряд» и «Вставить код» (шаг 7, §3.6.10).
 * Вторая запускает тот же импорт, что и поле под H1: читает буфер, а если браузер
 * не дал — ставит фокус в поле и подсказывает вставить вручную.
 */
const { squads, canAdd, add } = useSquads()
const { selectTarget } = useTarget()
const { push } = useToast()
const { pasteFromClipboard } = useShareCode()
const { t } = useLocale()

async function onAdd(): Promise<void> {
  if (!canAdd.value) {
    push('info', t('squad.limit'))
    return
  }

  const squad = add()
  if (squad === null) return

  selectTarget(squad.id, 0, 'character')
  await nextTick()
  scrollToSquad(squad.id)
}
</script>

<template>
  <section aria-labelledby="squads-title">
    <div class="flex items-center gap-3">
      <h2 id="squads-title" class="text-h2">{{ t('squad.add') }}</h2>

      <button
        id="squads-add"
        type="button"
        :aria-disabled="canAdd ? 'false' : 'true'"
        :aria-label="t('squad.addTeam')"
        :title="canAdd ? t('squad.addTeam') : t('squad.limit')"
        :class="[
          'inline-flex size-11 items-center justify-center rounded-pill bg-brand-purple-soft text-brand-purple transition-colors',
          canAdd ? 'hover:bg-brand-purple/15' : 'cursor-not-allowed opacity-40',
        ]"
        @click="onAdd"
      >
        <Icon name="lucide:plus" class="size-5" aria-hidden="true" />
      </button>
    </div>

    <div v-if="squads.length === 0" class="mt-4 rounded-card border border-border bg-surface p-8 text-center">
      <p class="text-body font-semibold">{{ t('squad.emptyTitle') }}</p>
      <p class="mt-1 text-small text-text-muted">{{ t('squad.emptyText') }}</p>

      <div class="mt-4 flex flex-col-reverse items-center justify-center gap-2 sm:flex-row">
        <BaseButton variant="secondary" @click="pasteFromClipboard">{{ t('calc.code.import') }}</BaseButton>
        <BaseButton @click="onAdd">{{ t('squad.addTeam') }}</BaseButton>
      </div>
    </div>

    <div v-else class="mt-4 flex flex-col gap-4">
      <SquadCard v-for="(squad, index) in squads" :key="squad.id" :squad="squad" :number="index + 1" />
    </div>
  </section>
</template>
