<script setup lang="ts">
/**
 * Маленькая метка (пилюля): редкость, тип оружия, «уже в отряде».
 * Цвет не единственный носитель смысла — текст внутри обязателен.
 */
withDefaults(defineProps<{ tone?: 'neutral' | 'brand' | 'l' | 'e' | 'gold' }>(), { tone: 'neutral' })

const TONES = {
  neutral: 'bg-surface-muted text-text-muted',
  brand: 'bg-brand-purple-soft text-brand-purple',
  l: 'bg-l/10 text-l',
  e: 'bg-e/10 text-e',
  gold: 'bg-brand-gold/15 text-text',
} as const
</script>

<template>
  <span :class="['inline-flex items-center gap-1 rounded-pill px-2.5 py-0.5 text-caption font-medium', TONES[tone]]">
    <slot />
  </span>
</template>
