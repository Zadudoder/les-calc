<script setup lang="ts">
// EN-лендинг: тот же компонент, язык берётся из адреса (/en).
usePageSeo({ path: '/', title: 'page.home.title', description: 'page.home.lead' })
</script>

<template>
  <HomePage />
</template>
