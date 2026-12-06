<script setup lang="ts">
// EN-калькулятор: тот же компонент, язык берётся из адреса (/en/calc).
usePageSeo({ path: '/calc', title: 'page.calc.title', description: 'page.calc.lead' })
</script>

<template>
  <CalcPage />
</template>
