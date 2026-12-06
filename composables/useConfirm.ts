/**
 * composables/useConfirm.ts — один глобальный диалог подтверждения (шаг 6).
 *
 * Канон: step-06-squad-actions.md §3.6.9 и §7.4, reference/a11y.md (модалки).
 *
 * `confirm({...})` возвращает `Promise<boolean>`: `true` — пользователь подтвердил,
 * `false` — «Отмена», Esc или клик по подложке. Диалог один на приложение, поэтому
 * запрос живёт в `useState`, а `ConfirmDialog` рендерится в `layouts/default.vue`.
 * Резолвер промиса в `useState` не кладём: функцию нельзя сериализовать, и она
 * не нужна ни одному компоненту — только самому `confirm()`.
 */

export interface ConfirmOptions {
  /** Заголовок диалога; он же доступное имя (`aria-labelledby` в `BaseModal`). */
  title: string
  message: string
  confirmLabel: string
  cancelLabel?: string
  /** `danger` — красная кнопка для удаления и прочих необратимых действий. */
  tone?: 'primary' | 'danger'
}

const CONFIRM_KEY = 'les:confirm'

/** Ожидающий ответ промис. Живёт в модуле: диалог на всё приложение один. */
let resolver: ((confirmed: boolean) => void) | null = null

export function useConfirm() {
  const request = useState<ConfirmOptions | null>(CONFIRM_KEY, () => null)

  /** Закрыть диалог и ответить ожидающему промису. */
  function settle(confirmed: boolean): void {
    const resolve = resolver
    resolver = null
    request.value = null
    resolve?.(confirmed)
  }

  /**
   * Спросить подтверждение. Если предыдущий диалог ещё открыт (двойной клик по двум
   * кнопкам подряд), он закрывается отказом — иначе первый промис никогда не завершится.
   */
  function confirm(options: ConfirmOptions): Promise<boolean> {
    settle(false)
    return new Promise<boolean>((resolve) => {
      resolver = resolve
      request.value = options
    })
  }

  /** Подтвердить: вызывается кнопкой диалога. */
  function accept(): void {
    settle(true)
  }

  /** Отменить: кнопка «Отмена», Esc или подложка. */
  function cancel(): void {
    settle(false)
  }

  return { request, confirm, accept, cancel }
}
