/**
 * composables/useCatalogDrawer.ts — каталог в правой панели на мобилке (шаг 8).
 *
 * Канон: step-08-mobile-dark-a11y.md §3.7.
 *
 * Состояние общее (`useState`), потому что открывают панель из одного места
 * (`MemberCard` — тап по слоту), а рисуют в другом (`CalcPage` → `CatalogDrawer`),
 * и ещё о нём нужно знать `ToastHost`: тост снизу не должен накрывать липкую
 * кнопку «Готово».
 *
 * Панель существует только в мобильной раскладке: с 1024 px каталог стоит в
 * странице (`v-if="!isMobileLayout"` в `CalcPage`), поэтому открытие панели
 * на десктопе ничего не меняет — `MemberCard` туда просто не ходит.
 */

// `useState` — Nuxt-автоимпорт (как в остальных composables): явный импорт из `vue`
// невозможен, там его нет, а из `#imports` он приходит только после `nuxt prepare`.

const OPEN_KEY = 'les:catalog-drawer'

/**
 * Мобильная/планшетная раскладка. Совпадает с `lg` в Tailwind (1024 px):
 * `max-width: 1023.98px`, чтобы на ровно 1024 px выигрывал десктоп.
 */
export const MOBILE_LAYOUT_QUERY = '(max-width: 1023.98px)'

export function useCatalogDrawer() {
  const isOpen = useState<boolean>(OPEN_KEY, () => false)

  /** Открыть панель каталога. Повторный вызов безопасен. */
  function open(): void {
    isOpen.value = true
  }

  function close(): void {
    isOpen.value = false
  }

  return { isOpen, open, close }
}
