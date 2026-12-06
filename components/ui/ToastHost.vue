<script setup lang="ts">
import { computed } from 'vue'
import { useCatalogDrawer } from '~/composables/useCatalogDrawer'

/**
 * Контейнер всплывающих сообщений.
 *
 * Два живых региона — `polite` и `assertive` — существуют в DOM постоянно,
 * даже когда тостов нет: скринридер объявляет только изменения внутри уже
 * существующего региона. Ошибки идут в assertive, остальное — в polite.
 *
 * Позиция `fixed` и `pointer-events-none` у обёртки: тосты не перехватывают
 * клики по странице, но сами кликабельны (`pointer-events-auto` в `BaseToast`).
 *
 * С шага 8 (`§3.7`) у тостов свой слой выше панели (`z-[70]` против `z-50`),
 * и пока открыта панель каталога, они поднимаются над липкой кнопкой «Готово»:
 * иначе сообщение накрыло бы единственный способ закрыть панель. Нижний
 * safe-area inset — чтобы на iPhone тост не упирался в системную полоску.
 */
const { politeToasts, assertiveToasts, dismiss, pause, resume } = useToast()
const { isOpen: isCatalogDrawerOpen } = useCatalogDrawer()

const wrapperClass = computed(() => [
  'pointer-events-none fixed inset-x-0 bottom-0 z-[70] flex flex-col items-center gap-2 px-4',
  isCatalogDrawerOpen.value
    ? 'pb-[calc(6rem_+_env(safe-area-inset-bottom))]'
    : 'pb-[calc(1rem_+_env(safe-area-inset-bottom))]',
])
</script>

<template>
  <div :class="wrapperClass">
    <div class="flex w-full flex-col items-center gap-2" role="status" aria-live="polite">
      <BaseToast
        v-for="toast in politeToasts"
        :key="toast.id"
        :toast="toast"
        @dismiss="dismiss"
        @pause="pause"
        @resume="resume"
      />
    </div>

    <div class="flex w-full flex-col items-center gap-2" role="alert" aria-live="assertive">
      <BaseToast
        v-for="toast in assertiveToasts"
        :key="toast.id"
        :toast="toast"
        @dismiss="dismiss"
        @pause="pause"
        @resume="resume"
      />
    </div>
  </div>
</template>
