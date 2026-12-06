<script setup lang="ts">
// RU-калькулятор. Рендерится только на клиенте (routeRules в nuxt.config).
usePageSeo({ path: '/calc', title: 'page.calc.title', description: 'page.calc.lead' })
</script>

<template>
  <CalcPage />
</template>
