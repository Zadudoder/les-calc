<script setup lang="ts">
const { locale } = useLocale()

// <html lang> обязан меняться вместе с языком (a11y, скринридеры, переносы, SEO).
// Функция-геттер: unhead пересчитывает head при смене locale.
useHead(() => ({
  htmlAttrs: {
    lang: locale.value,
  },
}))
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
