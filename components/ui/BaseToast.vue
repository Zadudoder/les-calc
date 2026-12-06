<script setup lang="ts">
import type { Toast } from '~/composables/useToast'

/**
 * Один тост: иконка по типу, текст, необязательное действие («Отменить») и закрытие.
 *
 * Сам тост не объявляет себя скринридеру: живые регионы — в `ToastHost`, они
 * существуют в DOM постоянно. Здесь только визуальная часть и пауза таймера
 * на наведение и фокус, чтобы сообщение не исчезло, пока его читают или
 * переходят к кнопке «Отменить» с клавиатуры.
 */
const props = defineProps<{ toast: Toast }>()

const emit = defineEmits<{
  dismiss: [id: number]
  pause: [id: number]
  resume: [id: number]
}>()

const { t } = useLocale()

function runAction(): void {
  props.toast.action?.onClick()
  emit('dismiss', props.toast.id)
}
</script>

<template>
  <div
    class="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-field border border-border bg-surface px-4 py-3 text-small text-text shadow-soft"
    @mouseenter="emit('pause', toast.id)"
    @mouseleave="emit('resume', toast.id)"
    @focusin="emit('pause', toast.id)"
    @focusout="emit('resume', toast.id)"
  >
    <Icon
      v-if="toast.type === 'success'"
      name="lucide:circle-check"
      class="size-5 shrink-0 text-brand-green"
      aria-hidden="true"
    />
    <Icon
      v-else-if="toast.type === 'error'"
      name="lucide:triangle-exclamation-point"
      class="size-5 shrink-0 text-danger"
      aria-hidden="true"
    />
    <Icon v-else name="lucide:info" class="size-5 shrink-0 text-brand-purple" aria-hidden="true" />

    <p class="min-w-0 flex-1">{{ toast.message }}</p>

    <button
      v-if="toast.action"
      type="button"
      class="inline-flex min-h-11 shrink-0 items-center rounded-field px-2 font-semibold text-brand-purple transition-colors hover:bg-brand-purple-soft lg:min-h-9"
      @click="runAction"
    >
      {{ toast.action.label }}
    </button>

    <button
      type="button"
      class="clear-btn shrink-0 opacity-100"
      :aria-label="t('common.close')"
      :title="t('common.close')"
      @click="emit('dismiss', toast.id)"
    >
      <Icon name="lucide:x" class="size-4" aria-hidden="true" />
    </button>
  </div>
</template>
