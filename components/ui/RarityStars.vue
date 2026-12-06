<script setup lang="ts">
import { computed, type Component } from 'vue'
import Rarity3Icon from '~/assets/svg/rarity-3.svg?component'
import Rarity4Icon from '~/assets/svg/rarity-4.svg?component'
import Rarity5Icon from '~/assets/svg/rarity-5.svg?component'

/**
 * Звёзды редкости (3–5). Каждая редкость — один готовый SVG: звёзды в нём
 * расставлены с одинаковым шагом и уже отцентрованы, поэтому ряд не разъезжается
 * от разной ширины отдельных иконок и не требует `gap`.
 *
 * Звёзды декоративны внутри, смысл несёт `aria-label` на обёртке:
 * `role="img"` + «Редкость: 5». Так скринридер не читает пять звёзд подряд.
 */
const props = withDefaults(
  defineProps<{
    rarity: number
    max?: number
    size?: 'sm' | 'md'
  }>(),
  { max: 5, size: 'sm' },
)

const { t } = useLocale()

const filled = computed(() => Math.max(0, Math.min(props.rarity, props.max)))

const ICONS: Record<3 | 4 | 5, Component> = {
  3: Rarity3Icon,
  4: Rarity4Icon,
  5: Rarity5Icon,
}

const icon = computed<Component | null>(() => {
  const value = filled.value
  return value === 3 || value === 4 || value === 5 ? ICONS[value] : null
})

const label = computed(() => t('rarity.label', { n: props.rarity }))

const SIZES = {
  sm: 'block h-3 w-auto max-w-full',
  md: 'block h-4 w-auto max-w-full',
} as const
</script>

<template>
  <span class="inline-flex items-center text-brand-gold" role="img" :aria-label="label">
    <component :is="icon" v-if="icon" :class="SIZES[size]" aria-hidden="true" />
  </span>
</template>
