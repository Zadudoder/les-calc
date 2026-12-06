<script setup lang="ts">
import { nextTick, onBeforeUnmount } from 'vue'
import { scrollToSquad } from '~/utils/scroll'
import { useCatalogDrawer } from '~/composables/useCatalogDrawer'

/**
 * Каталог в правой панели на мобилке (шаг 8, §3.7).
 *
 * Панель — не отдельный каталог, а тот же `FilterPanel` + `CatalogGrid`, что и в
 * странице: выбор карточки заполняет цель и остаётся в панели («выбор заполняет
 * цель и авто-переходит; панель остаётся открытой»). Заголовок панели — сама цель
 * («Отряд №1 · Слот 2 · Оружие»), поэтому липкую строку цели внутри сетки не дублируем.
 *
 * «Готово» — липкая кнопка в подвале: закрывает панель и прокручивает к отряду.
 * Фокус при закрытии `BaseModal` возвращает на поле слота (это и есть «источник»),
 * после чего страница доезжает до карточки отряда.
 *
 * Состояние живёт в `useCatalogDrawer` (общее), поэтому панель закрываем и при
 * уходе со страницы: иначе следующий заход на `/calc` открыл бы её сразу.
 */
const { isOpen, close } = useCatalogDrawer()
const { target, targetLabel } = useCatalog()
const { t } = useLocale()

/** «Готово»: взять id отряда из цели, закрыть панель, прокрутить страницу к карточке. */
async function onDone(): Promise<void> {
  const squadId = target.value?.squadId ?? null
  close()
  await nextTick()
  if (squadId !== null) scrollToSquad(squadId)
}

onBeforeUnmount(close)
</script>

<template>
  <AppDrawer
    :open="isOpen"
    :title="targetLabel || t('catalog.panel')"
    panel-id="catalog-drawer"
    :padded="false"
    @close="close"
  >
    <FilterPanel :collapsible="false" />
    <CatalogGrid :show-target="false" :inner-scroll="false" :escape-clears-target="false" />

    <template #footer>
      <BaseButton class="w-full" @click="onDone">{{ t('catalog.done') }}</BaseButton>
    </template>
  </AppDrawer>
</template>
