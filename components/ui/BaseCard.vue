<script setup lang="ts">
/**
 * Базовый контейнер-карточка: поверхность, рамка, тень, радиус 24 px.
 * Цвета берутся из токенов, поэтому карточка сама меняется в тёмной теме.
 */
withDefaults(defineProps<{ padded?: boolean }>(), { padded: true })
</script>

<template>
  <div :class="['rounded-card border border-border bg-surface shadow-soft', padded ? 'p-6' : '']">
    <slot />
  </div>
</template>
