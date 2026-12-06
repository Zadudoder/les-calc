<script setup lang="ts">
// RU-лендинг. Разметка — в общем компоненте, здесь только SEO.
usePageSeo({ path: '/', title: 'page.home.title', description: 'page.home.lead' })
</script>

<template>
  <HomePage />
</template>
