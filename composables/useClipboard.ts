/**
 * composables/useClipboard.ts — буфер обмена и запасной диалог с кодом (шаг 7).
 *
 * Канон: step-07-share-code-ui.md §3.6.2 и §3.6.8, reference/share-code.md §6.6.
 *
 * Зачем обёртка над VueUse:
 *  - `copy()` возвращает `boolean`, а не бросает: вызывающему коду не нужно
 *    ловить исключения и одинаково обрабатывать «скопировали» и «не вышло»;
 *  - когда буфер недоступен, код не теряется: открывается один общий диалог
 *    `ClipboardFallback` (живёт в `layouts/default.vue`), куда кладётся сам код,
 *    чтобы пользователь выделил его и скопировал вручную;
 *  - `read()` нужен кнопке «Вставить из буфера»: у `useClipboard` из VueUse чтение
 *    привязано к событиям copy/cut и происходит само, а нам нужен явный запрос
 *    по клику.
 *
 * Особенность VueUse: `copy()` не бросает и молча ничего не делает, если Clipboard
 * API нет. Поэтому «получилось» определяем по `copied`, а недоступность — по
 * `isSupported` (он же учитывает `legacy`-режим с `document.execCommand`).
 */

import { useClipboard as useVueUseClipboard } from '@vueuse/core'

/**
 * Код для запасного диалога. `null` — диалог закрыт.
 * `useState` — состояние на приложение: диалог один, как и у `useConfirm`.
 */
const FALLBACK_KEY = 'les:clipboard:fallback'

export function useClipboard() {
  const fallbackCode = useState<string | null>(FALLBACK_KEY, () => null)

  // `legacy: true` — запасной путь `document.execCommand('copy')` для браузеров
  // без Clipboard API и для страниц, которым браузер не выдал разрешение.
  const { copy: writeClipboard, copied, isSupported } = useVueUseClipboard({ legacy: true })

  /** Скопировать текст. `false` — буфер недоступен, нужен запасной диалог. */
  async function copy(text: string): Promise<boolean> {
    if (!import.meta.client || !isSupported.value) return false

    try {
      await writeClipboard(text)
    } catch {
      return false
    }

    return copied.value
  }

  /** Прочитать текст из буфера. `null` — браузер не дал прочитать. */
  async function read(): Promise<string | null> {
    if (!import.meta.client) return null

    try {
      return await navigator.clipboard.readText()
    } catch {
      return null
    }
  }

  /** Открыть диалог с кодом, который не удалось записать в буфер. */
  function showFallback(code: string): void {
    fallbackCode.value = code
  }

  function closeFallback(): void {
    fallbackCode.value = null
  }

  return { copy, read, isSupported, fallbackCode, showFallback, closeFallback }
}
