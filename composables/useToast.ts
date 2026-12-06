/**
 * composables/useToast.ts — короткие сообщения внизу экрана (шаг 5; в шаге 6 тосты
 * используются для подтверждённых действий, лимита отрядов и localStorage).
 *
 * Канон: step-05-calculator-read.md §7.4 и reference/a11y.md:
 *  - авто-скрытие 6–8 с, пауза на hover;
 *  - у тоста может быть действие «Отменить» (сброс оружия, очистка слота);
 *  - регионы `aria-live` живут в `ToastHost` и существуют до появления текста,
 *    иначе скринридер не объявит сообщение.
 *
 * Таймеры хранятся в модуле, а не в `useState`: функцию нельзя сериализовать,
 * а тосты и так живут только в браузере (калькулятор — SPA).
 */

import { computed } from 'vue'

export type ToastType = 'info' | 'success' | 'error'

export interface ToastAction {
  label: string
  onClick: () => void
}

export interface Toast {
  id: number
  type: ToastType
  message: string
  /** Кнопка-действие, обычно «Отменить». */
  action?: ToastAction
  /** Сколько миллисекунд тост висит на экране. */
  duration: number
}

interface ToastOptions {
  action?: ToastAction
  duration?: number
}

const TOASTS_KEY = 'les:toasts'
const DEFAULT_DURATION: Record<ToastType, number> = { info: 7000, success: 6000, error: 8000 }

const timers = new Map<number, ReturnType<typeof setTimeout>>()
let nextId = 1

export function useToast() {
  const toasts = useState<Toast[]>(TOASTS_KEY, () => [])

  function clearTimer(id: number): void {
    const timer = timers.get(id)
    if (timer !== undefined) {
      clearTimeout(timer)
      timers.delete(id)
    }
  }

  function dismiss(id: number): void {
    clearTimer(id)
    const index = toasts.value.findIndex((toast) => toast.id === id)
    if (index !== -1) toasts.value.splice(index, 1)
  }

  function schedule(toast: Toast): void {
    if (!import.meta.client) return
    clearTimer(toast.id)
    timers.set(
      toast.id,
      setTimeout(() => dismiss(toast.id), toast.duration)
    )
  }

  /** Показать тост. Возвращает id — его можно закрыть досрочно. */
  function push(type: ToastType, message: string, options: ToastOptions = {}): number {
    const toast: Toast = {
      id: nextId,
      type,
      message,
      action: options.action,
      duration: options.duration ?? DEFAULT_DURATION[type]
    }
    nextId += 1
    toasts.value.push(toast)
    schedule(toast)
    return toast.id
  }

  /** Наведение мышью: таймер останавливается, пока пользователь читает. */
  function pause(id: number): void {
    clearTimer(id)
  }

  function resume(id: number): void {
    const toast = toasts.value.find((item) => item.id === id)
    if (toast) schedule(toast)
  }

  const politeToasts = computed(() => toasts.value.filter((toast) => toast.type !== 'error'))
  const assertiveToasts = computed(() => toasts.value.filter((toast) => toast.type === 'error'))

  return { toasts, politeToasts, assertiveToasts, push, dismiss, pause, resume }
}
