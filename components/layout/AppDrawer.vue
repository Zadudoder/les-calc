<script setup lang="ts">
/**
 * Правая выезжающая панель (§3.7, шаг 8).
 *
 * Общая оболочка для двух сценариев: навигация по бургеру в шапке и каталог
 * персонажей/оружия на мобилке. Ширина `min(420px, 92vw)`, высота `100dvh`,
 * выезд справа, подложка, safe-area insets — вся механика в `BaseModal`
 * (focus trap, Esc, возврат фокуса, блокировка прокрутки страницы), здесь только
 * слоты: тело и необязательный липкий подвал («Готово» у каталога).
 *
 * Слоты пробрасываются динамически (`v-for` по `$slots`), а не двумя фиксированными
 * `<template #...>`: подвал нужен только каталогу, и `BaseModal` решает по наличию
 * слота, рисовать ли нижнюю полосу с safe-area inset. При `v-if` на `<template #footer>`
 * слот существовал бы всегда — с пустой полосой в панели навигации.
 *
 * `panelId` уходит в `BaseModal`, чтобы кнопки-источники могли сослаться на панель
 * через `aria-controls`, пока она открыта.
 */
const props = withDefaults(
  defineProps<{
    open: boolean
    /** Заголовок панели: «Меню» или цель каталога «Отряд №1 · Слот 2 · Оружие». */
    title: string
    panelId?: string
    /** Отступы тела. У каталога их нет — фильтры и сетка красят края сами. */
    padded?: boolean
  }>(),
  // `padded` по умолчанию включён: boolean-проп без default Vue приводит к `false`,
  // и панель навигации осталась бы без отступов.
  { padded: true },
)

const emit = defineEmits<{ close: [] }>()
</script>

<template>
  <BaseModal
    :open="props.open"
    :title="props.title"
    :panel-id="props.panelId"
    :padded="props.padded"
    placement="right"
    @close="emit('close')"
  >
    <template v-for="(_, name) in $slots" #[name]="slotProps">
      <slot :name="name" v-bind="slotProps ?? {}" />
    </template>
  </BaseModal>
</template>
