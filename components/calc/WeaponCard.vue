<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Weapon } from '~/types/les'

/**
 * Карточка оружия в каталоге: иконка, тип, звёзды и имя.
 *
 * `disabled` используется, если оружие не подходит по типу персонажу в целевом слоте.
 * Обычно такие карточки уже отфильтрованы (`useCatalog`), disabled остаётся страховкой.
 */
const props = defineProps<{
  weapon: Weapon
  selected?: boolean
  disabled?: boolean
}>()

const emit = defineEmits<{ pick: [] }>()

const { locale } = useLocale()

const RARITY_CLASS: Record<number, string> = {
  3: 'card-rarity-3',
  4: 'card-rarity-4',
  5: 'card-rarity-5'
}

const name = computed(() => props.weapon.name[locale.value])

// Сломанная картинка не должна оставлять пустой квадрат (§3.6.10).
const imageFailed = ref(false)
const initials = computed(() =>
  name.value
    .trim()
    .split(/\s+/)
    .map((word) => Array.from(word)[0] ?? '')
    .slice(0, 2)
    .join('')
    .toUpperCase()
)
</script>

<template>
  <button
    type="button"
    :disabled="disabled"
    :aria-label="name"
    :aria-pressed="selected ? 'true' : undefined"
    :class="[
      'group relative block w-full overflow-hidden rounded-inner border text-left transition-transform',
      RARITY_CLASS[weapon.rarity],
      selected ? 'ring-2 ring-brand-gold ring-offset-2 ring-offset-surface' : '',
      disabled ? 'cursor-not-allowed opacity-60' : 'hover:-translate-y-0.5 focus-visible:-translate-y-0.5',
    ]"
    @click="emit('pick')"
  >
    <span class="relative block aspect-square w-full overflow-hidden">
      <!-- Иконки оружия — предметные, с прозрачным фоном: вписываем их с отступом. -->
      <img
        v-if="!imageFailed"
        :src="weapon.icon"
        alt=""
        width="256"
        height="256"
        loading="lazy"
        decoding="async"
        class="size-full object-contain p-1"
        @error="imageFailed = true"
      />
      <span
        v-else
        class="grid size-full place-items-center bg-surface-muted text-h3 text-text-muted"
        aria-hidden="true"
      >
        {{ initials }}
      </span>
      <WeaponTypeIcon :type="weapon.type" class="absolute right-1 top-1 drop-shadow" />
      <RarityStars :rarity="weapon.rarity" class="absolute inset-x-0 bottom-1 justify-center" />
    </span>
    <span class="name-plate block truncate px-1.5 py-1 text-center text-caption font-medium">{{ name }}</span>
  </button>
</template>
