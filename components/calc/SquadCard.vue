<script setup lang="ts">
import type { Squad } from '~/types/les'

/**
 * Карточка отряда (шаги 5–7): шапка с LES и действиями, четыре карточки участников,
 * «Учесть» и кнопка «Скопировать код» в самом низу (§3.6.8).
 *
 * `tabindex="-1"` нужен ровно для одного случая: после удаления отряда фокус
 * переносится на соседнюю карточку (§3.6.9), а в обычной табуляции карточка не участвует.
 */
defineProps<{ squad: Squad; number: number }>()
</script>

<template>
  <BaseCard :id="`squad-${squad.id}`" tabindex="-1" class="scroll-mt-24">
    <SquadHeader :squad="squad" :number="number" />

    <!-- Сетка отряда (§3.7): 1 колонка < 640 px, 2 — 640–1023 px, 4 — ≥ 1024 px. -->
    <div class="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <MemberCard
        v-for="(slot, index) in squad.slots"
        :key="index"
        :squad-id="squad.id"
        :slot-index="index"
        :slot="slot"
      />
    </div>

    <AdjustmentsList :squad="squad" />

    <CopyCodeButton :squad="squad" :number="number" />
  </BaseCard>
</template>
