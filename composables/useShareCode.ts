/**
 * composables/useShareCode.ts — импорт отряда из кода (шаг 7).
 *
 * Канон: step-07-share-code-ui.md §3.6.2 и §6.6, reference/share-code.md §6.4–6.6.
 *
 * Поле ввода и текст ошибки живут здесь, а не в `CodeImport`: кнопка «Вставить код»
 * в пустом состоянии списка отрядов (`SquadList`, §3.6.10) должна запускать тот же
 * импорт и подсвечивать ту же ошибку. Поле одно на страницу, поэтому и состояние одно.
 *
 * Порядок проверок важен (§3.6.2):
 *  1. пустое поле — «Вставьте код» (иначе пустая вставка при 10 отрядах ругалась бы
 *     на лимит, хотя пользователь ничего не вставил);
 *  2. лимит 10 отрядов — импорт не выполняется вовсе;
 *  3. разбор кода — ошибки §6.4 через `CodeError`;
 *  4. добавление в конец списка, очистка поля, тост, плавная прокрутка к отряду.
 *
 * Поле не попадает в localStorage: `useState` живёт в памяти страницы (§3.6.2),
 * и после успешного импорта всегда пустое.
 */

import { nextTick } from 'vue'
import type { Squad, SquadContent } from '~/types/les'
import { MAX_SHARE_CODE_LENGTH, MAX_SQUADS } from '~/utils/constants'
import { CODE_ERROR_KEYS } from '~/utils/labels'
import { scrollToSquad } from '~/utils/scroll'
import { CodeError, decodeSquad } from '~/utils/shareCode'
import { useClipboard } from './useClipboard'
import { useData } from './useData'
import { useSquads } from './useSquads'
import { useToast } from './useToast'

/** id поля кода: на него ставит фокус кнопка в пустом состоянии списка отрядов. */
export const CODE_INPUT_ID = 'code-import'

const CODE_KEY = 'les:share-code'
const ERROR_KEY = 'les:share-code:error'

export function useShareCode() {
  const code = useState<string>(CODE_KEY, () => '')
  const error = useState<string | null>(ERROR_KEY, () => null)

  const { characterIndex, weaponIndex } = useData()
  const { squads, addFromContent } = useSquads()
  const { read } = useClipboard()
  const { push } = useToast()
  const { t } = useLocale()

  /** Ошибка показывается дважды: текстом под полем и тостом (§3.6.2). */
  function showError(message: string): void {
    error.value = message
    push('error', message)
  }

  /** Пользователь начал править код — старая ошибка больше не актуальна. */
  function clearError(): void {
    error.value = null
  }

  /** Крестик в поле: стереть введённый код и снять прошлую ошибку. */
  function clearCode(): void {
    code.value = ''
    clearError()
  }

  /** Вернуть фокус в поле: после неудачного чтения буфера и из пустого состояния. */
  function focusInput(): void {
    if (!import.meta.client) return
    document.getElementById(CODE_INPUT_ID)?.focus()
  }

  /**
   * Разобрать строку и добавить отряд. Возвращает добавленный отряд или `null`.
   * Поле очищается только при успехе: с ошибкой код остаётся, чтобы его можно было
   * поправить или выделить (§3.6.2).
   */
  async function addCode(value: string): Promise<Squad | null> {
    if (value.trim() === '') {
      showError(t('calc.code.error.empty'))
      return null
    }

    if (squads.value.length >= MAX_SQUADS) {
      showError(t('squad.limit'))
      return null
    }

    let content: SquadContent
    try {
      content = decodeSquad(value, { characters: characterIndex, weapons: weaponIndex })
    } catch (cause) {
      // Текст берём из таблицы §6.4; всё, что не `CodeError`, — общий «код несовместим».
      showError(cause instanceof CodeError ? t(CODE_ERROR_KEYS[cause.code]) : t('calc.code.invalid'))
      return null
    }

    const squad = addFromContent(content)
    if (squad === null) {
      showError(t('squad.limit'))
      return null
    }

    code.value = ''
    clearError()
    push('success', t('calc.code.success'))

    await nextTick()
    scrollToSquad(squad.id)
    return squad
  }

  /** Enter в поле и кнопка импорта: разобрать то, что уже введено. */
  async function importCode(): Promise<Squad | null> {
    return addCode(code.value)
  }

  /** Кнопка буфера и «Вставить код» в пустом состоянии: прочитать буфер и импортировать. */
  async function pasteFromClipboard(): Promise<Squad | null> {
    const text = await read()
    if (text === null) {
      push('info', t('calc.code.readFailed'))
      focusInput()
      return null
    }

    code.value = text.slice(0, MAX_SHARE_CODE_LENGTH)
    return addCode(code.value)
  }

  /** Вставка Ctrl+V прямо в поле: текст уже в событии, повторно буфер не читаем. */
  async function importPasted(text: string): Promise<Squad | null> {
    code.value = text.slice(0, MAX_SHARE_CODE_LENGTH)
    return addCode(code.value)
  }

  return { code, error, clearError, clearCode, focusInput, importCode, pasteFromClipboard, importPasted }
}
