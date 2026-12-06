<script setup lang="ts">
// EN-правила: тот же компонент, язык берётся из адреса (/en/rules).
usePageSeo({ path: '/rules', title: 'page.rules.title', description: 'page.rules.lead' })
</script>

<template>
  <RulesPage />
</template>
