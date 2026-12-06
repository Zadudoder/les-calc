<script setup lang="ts">
import { computed } from 'vue'
import SunIcon from '~/assets/svg/sun.svg?component'

/**
 * Переключатель темы по кругу: system → light → dark → system.
 *
 * `colorMode.preference` — это выбор пользователя (может быть `system`),
 * а `colorMode.value` — уже разрешённое значение (`light`/`dark`), по которому
 * `@nuxtjs/color-mode` ставит класс на <html>. Мы показываем и крутим именно
 * preference, иначе состояние «как в системе» терялось бы.
 */
const { t } = useLocale()
const colorMode = useColorMode()

type ThemePreference = 'system' | 'light' | 'dark'

const ORDER: readonly ThemePreference[] = ['system', 'light', 'dark']

// Ключ словаря на каждое состояние — обычный объект, а не склейка строки:
// так компилятор проверяет, что ключи существуют, и Tailwind/словарь не разъезжаются.
const LABELS = {
  system: 'theme.system',
  light: 'theme.light',
  dark: 'theme.dark',
} as const

const preference = computed<ThemePreference>(() => {
  const current = colorMode.preference
  return (ORDER as readonly string[]).includes(current) ? (current as ThemePreference) : 'system'
})

const label = computed(() => t(LABELS[preference.value]))

function cycle() {
  const index = ORDER.indexOf(preference.value)
  colorMode.preference = ORDER[(index + 1) % ORDER.length]
}
</script>

<template>
  <BaseIconButton variant="outline" :label="label" :title="t('theme.switch')" @click="cycle">
    <SunIcon v-if="preference === 'light'" class="size-6" aria-hidden="true" />
    <Icon v-else-if="preference === 'dark'" name="lucide:moon" class="size-6" aria-hidden="true" />
    <Icon v-else name="lucide:monitor" class="size-6" aria-hidden="true" />
  </BaseIconButton>
</template>
