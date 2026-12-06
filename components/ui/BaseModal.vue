<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useId, useSlots, watch } from 'vue'

/**
 * Оболочка диалога: модалка по центру или выезжающая панель справа (шаг 8, §3.7).
 *
 * Что здесь уже есть (требования a11y.md действуют с шага 1):
 *  - `role="dialog"` + `aria-modal="true"` + имя из заголовка (`aria-labelledby`);
 *  - Esc закрывает;
 *  - focus trap: Tab и Shift+Tab ходят только внутри панели;
 *  - при открытии фокус уходит в элемент с `data-autofocus` (в подтверждении это
 *    «Отмена», §3.6.9), иначе — в первый фокусируемый, при закрытии возвращается
 *    туда, где был;
 *  - фон не прокручивается, пока диалог открыт.
 *
 * Панель справа — это `AppDrawer`: ширина `min(420px, 92vw)`, высота `100dvh`,
 * safe-area insets (`env(safe-area-inset-*)`, нужен `viewport-fit=cover` в `<meta>`).
 * Тело панели прокручивается отдельно, шапка и подвал стоят на месте — так липкая
 * кнопка «Готово» в каталоге не уезжает и не перекрывает сетку.
 *
 * Анимация (§3.10): подложка гаснет, панель выезжает на 12 px, модалка всплывает
 * на 8 px, 200 мс `ease-out`. `prefers-reduced-motion` выключает переходы целиком
 * (общее правило в `assets/css/main.css`).
 *
 * `aria-controls` у кнопок-источников ставится только пока панель в DOM: узел
 * создаётся при открытии, а ссылка на несуществующий id — ошибка axe
 * (`aria-valid-attr-value`), поэтому idref не висит «в пустоту».
 *
 * Рендер через <Teleport to="body">: иначе `fixed` внутри sticky-шапки с
 * `backdrop-filter` может обрезаться или уехать вместе с ней.
 */
const props = withDefaults(
  defineProps<{
    open: boolean
    /** Доступное имя и одновременно видимый заголовок. */
    title: string
    placement?: 'center' | 'right'
    /** id панели — на него ссылаются `aria-controls` кнопок-бургера и слотов. */
    panelId?: string
    /** Паддинг тела. У каталога в панели его нет: фильтры и сетка красят края сами. */
    padded?: boolean
  }>(),
  { placement: 'center', padded: true },
)

const emit = defineEmits<{ close: [] }>()

const { t } = useLocale()

const titleId = useId()
const panelRef = ref<HTMLElement | null>(null)
/** Наличие подвала видно только через слоты: от него зависит нижний safe-area inset тела. */
const slots = useSlots()

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

const PLACEMENTS = {
  center: { wrapper: 'items-center justify-center p-4', panel: 'max-h-full w-full max-w-md rounded-card' },
  right: { wrapper: 'justify-end', panel: 'h-dvh max-h-dvh w-[min(420px,92vw)] rounded-none' },
} as const

/** Отдельные классы шапки/подвала: у модалки они «внутри» отступов, у панели — полосами. */
const HEADER_CLASS = computed(() =>
  props.placement === 'right' ? 'shrink-0 border-b border-border px-4 py-3' : 'shrink-0 p-6 pb-0',
)

const BODY_CLASS = computed(() => [
  'flex-1 overflow-y-auto overscroll-contain',
  props.padded ? 'p-6' : 'p-0',
  // Нижний inset нужен, только когда подвала нет (панель навигации): иначе последний
  // пункт меню упирается в системную полоску iPhone. Если подвал есть, inset берёт он.
  props.placement === 'right' && slots.footer === undefined
    ? 'pb-[max(1.5rem,env(safe-area-inset-bottom))]'
    : '',
])

const FOOTER_CLASS = computed(() =>
  props.placement === 'right'
    ? 'shrink-0 border-t border-border px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]'
    : 'shrink-0 p-6 pt-0',
)

/** Вырез экрана: верх и правый край панели (лежит у правой кромки в портрете/ландшафте). */
const PANEL_EXTRA = computed(() =>
  props.placement === 'right' ? 'pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)]' : '',
)

let lastActiveElement: HTMLElement | null = null
let previousBodyOverflow = ''

function focusableElements(): HTMLElement[] {
  const panel = panelRef.value
  if (!panel) return []
  // getClientRects().length > 0 — элемент реально отрисован (не hidden/display:none).
  return Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (element) => element.getClientRects().length > 0,
  )
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault()
    emit('close')
    return
  }

  if (event.key !== 'Tab') return

  const items = focusableElements()

  if (items.length === 0) {
    event.preventDefault()
    panelRef.value?.focus()
    return
  }

  const first = items[0]
  const last = items[items.length - 1]
  const active = document.activeElement

  if (event.shiftKey && (active === first || active === panelRef.value)) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && active === last) {
    event.preventDefault()
    first.focus()
  }
}

watch(
  () => props.open,
  async (open) => {
    if (!import.meta.client) return

    if (open) {
      lastActiveElement = document.activeElement instanceof HTMLElement ? document.activeElement : null
      previousBodyOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'

      await nextTick()
      // Приоритет — явно помеченный элемент: у подтверждения это «Отмена»,
      // чтобы случайный Enter не удалил отряд.
      const autofocus = panelRef.value?.querySelector<HTMLElement>('[data-autofocus]') ?? null
      if (autofocus !== null && autofocus.getClientRects().length > 0) {
        autofocus.focus()
      } else {
        const items = focusableElements()
        ;(items[0] ?? panelRef.value)?.focus()
      }
    } else {
      document.body.style.overflow = previousBodyOverflow
      // preventScroll: возврат фокуса не должен дёргать страницу. Куда прокрутить —
      // решает тот, кто закрыл панель (у каталога это «Готово» и карточка отряда).
      lastActiveElement?.focus({ preventScroll: true })
      lastActiveElement = null
    }
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  if (!import.meta.client) return
  document.body.style.overflow = previousBodyOverflow
})
</script>

<template>
  <Teleport to="body">
    <Transition name="ui-fade">
      <div v-if="open" :class="['fixed inset-0 z-50 flex', PLACEMENTS[placement].wrapper]">
        <!-- Подложка. Для скринридера её нет: закрыть можно Esc или кнопкой «Закрыть». -->
        <div class="absolute inset-0 bg-scrim/50" aria-hidden="true" @click="emit('close')" />

        <div
          :id="panelId"
          ref="panelRef"
          role="dialog"
          aria-modal="true"
          :aria-labelledby="titleId"
          tabindex="-1"
          :class="[
            'ui-panel relative flex flex-col overflow-hidden bg-surface shadow-soft',
            placement === 'right' ? 'ui-panel-right' : 'ui-panel-center',
            PLACEMENTS[placement].panel,
            PANEL_EXTRA,
          ]"
          @keydown="onKeydown"
        >
          <div :class="['flex items-start justify-between gap-4', HEADER_CLASS]">
            <h2 :id="titleId" class="min-w-0 text-h3">{{ title }}</h2>
            <BaseIconButton :label="t('common.close')" @click="emit('close')">
              <Icon name="lucide:x" class="size-5" aria-hidden="true" />
            </BaseIconButton>
          </div>

          <div :class="BODY_CLASS">
            <slot />
          </div>

          <div v-if="$slots.footer" :class="FOOTER_CLASS">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
