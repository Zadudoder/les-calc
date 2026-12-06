/**
 * utils/scroll.ts — прокрутка к карточке отряда (шаги 5–7).
 *
 * Одна и та же операция нужна после добавления, дублирования и импорта отряда:
 * найти карточку по `id` и аккуратно подвести её к экрану. Правило про
 * `prefers-reduced-motion` (a11y.md) тоже одно на всех, поэтому оно здесь,
 * а не в четырёх копиях по компонентам.
 *
 * Функция работает только в браузере: на SSR `document` нет, а `import.meta.client`
 * в Node (`vitest`) просто `undefined` — оба случая дают тихий выход.
 */

/** `id` карточки отряда в разметке: `SquadCard` ставит `squad-<id>`. */
export const SQUAD_ELEMENT_PREFIX = 'squad-'

/**
 * Прокрутить к отряду.
 *
 * @param squadId внутренний `id` отряда (не номер и не `gameId`)
 * @param block куда выравнивать карточку: сверху (по умолчанию) или по центру
 */
export function scrollToSquad(squadId: string, block: ScrollLogicalPosition = 'start'): void {
  if (!import.meta.client) return

  const element = document.getElementById(`${SQUAD_ELEMENT_PREFIX}${squadId}`)
  if (element === null) return

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  element.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block })
}
