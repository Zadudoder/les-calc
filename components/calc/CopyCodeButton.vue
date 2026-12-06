<script setup lang="ts">
import type { Squad } from '~/types/les'
import { useClipboard } from '~/composables/useClipboard'
import { useToast } from '~/composables/useToast'
import { encodeSquad } from '~/utils/shareCode'

/**
 * Кнопка «Скопировать код» (шаг 7, §3.6.8).
 *
 * Стоит внизу карточки отряда, после блока «Учесть»: код собирается в момент клика
 * из текущего состояния отряда, поэтому всегда соответствует тому, что на экране.
 *
 * Успех — тост «Код отряда №N скопирован». Если буфер недоступен — запасной диалог
 * с readonly-полем (`ClipboardFallback`), где код можно выделить и скопировать вручную.
 * Отдельной кнопки «Ссылка» нет: шеринга через `?team=` в v1 нет.
 */
const props = defineProps<{ squad: Squad; number: number }>()

const { copy, showFallback } = useClipboard()
const { push } = useToast()
const { t } = useLocale()

async function onCopy(): Promise<void> {
  const code = encodeSquad(props.squad)

  if (await copy(code)) {
    push('success', t('squad.copy.success', { n: props.number }))
    return
  }

  showFallback(code)
}
</script>

<template>
  <div class="mt-5">
    <!-- На мобилке кнопка на всю ширину карточки (§3.7), на десктопе — по содержимому. -->
    <BaseButton variant="secondary" class="w-full sm:w-auto" @click="onCopy">
      <Icon name="lucide:copy" class="size-5" aria-hidden="true" />
      {{ t('squad.copy') }}
    </BaseButton>
  </div>
</template>
