<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Character } from '~/types/les'

/**
 * Карточка персонажа в каталоге: портрет, стихия, тип оружия, звёзды и имя.
 *
 * Состояния: обычное, hover, selected (стоит в целевом слоте), disabled
 * (дубликат или вторая карточка группы — тогда бейдж «Уже в отряде»).
 * Настоящий `disabled` у кнопки, а не только цвет: так карточка выпадает
 * из порядка табуляции и не выбирается с клавиатуры.
 */
const props = defineProps<{
  character: Character
  selected?: boolean
  disabled?: boolean
  already?: boolean
}>()

const emit = defineEmits<{ pick: [] }>()

const { t, locale } = useLocale()

/** Класс градиента по редкости — строки статичные, чтобы Tailwind их увидел. */
const RARITY_CLASS: Record<number, string> = {
  3: 'card-rarity-3',
  4: 'card-rarity-4',
  5: 'card-rarity-5'
}

const name = computed(() => props.character.name[locale.value])

/** Имя кнопки: для дубликата к нему добавляется причина недоступности. */
const label = computed(() => (props.already ? `${name.value} — ${t('catalog.already')}` : name.value))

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
    :aria-label="label"
    :aria-pressed="selected ? 'true' : undefined"
    :class="[
      'group relative block w-full overflow-hidden rounded-inner border text-left transition-transform',
      RARITY_CLASS[character.rarity],
      selected ? 'ring-2 ring-brand-gold ring-offset-2 ring-offset-surface' : '',
      disabled ? 'cursor-not-allowed opacity-60' : 'hover:-translate-y-0.5 focus-visible:-translate-y-0.5',
    ]"
    @click="emit('pick')"
  >
    <span class="relative block aspect-square w-full overflow-hidden">
      <img
        v-if="!imageFailed"
        :src="character.icon"
        alt=""
        width="256"
        height="256"
        loading="lazy"
        decoding="async"
        class="size-full object-cover"
        @error="imageFailed = true"
      />
      <span
        v-else
        class="grid size-full place-items-center bg-surface-muted text-h3 text-text-muted"
        aria-hidden="true"
      >
        {{ initials }}
      </span>
      <ElementIcon
        v-if="character.element"
        :element="character.element"
        class="absolute left-1 top-1 drop-shadow"
      />
      <WeaponTypeIcon :type="character.weaponType" class="absolute right-1 top-1 drop-shadow" />
      <span
        v-if="already"
        class="absolute inset-x-1 bottom-1 rounded-pill bg-bg/90 px-1.5 py-0.5 text-center text-caption font-medium text-text"
      >
        {{ t('catalog.already') }}
      </span>
      <RarityStars v-else :rarity="character.rarity" class="absolute inset-x-0 bottom-1 justify-center" />
    </span>
    <span class="name-plate block truncate px-1.5 py-1 text-center text-caption font-medium">{{ name }}</span>
  </button>
</template>
