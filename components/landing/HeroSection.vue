<script setup lang="ts">
/**
 * Верхний блок лендинга: бейдж, H1, видео, две кнопки и строка про формулу.
 * Текст — из словаря, поэтому RU и EN используют один и тот же компонент.
 */
const { t, localePath } = useLocale()
</script>

<template>
  <section class="container-page py-6 text-center lg:py-10">
    <!-- Бейдж — не заголовок, поэтому это <p>: скринридер не добавит его в оглавление. -->
    <p
      class="inline-flex items-center rounded-pill bg-brand-purple-soft px-4 py-1.5 text-label uppercase text-brand-purple"
    >
      {{ t('home.badge') }}
    </p>

    <h1 class="mx-auto mt-2 max-w-4xl text-balance text-h1-mobile md:text-h1">
      {{ t('home.title') }}
    </h1>

    <div class="mx-auto mt-4 max-w-4xl">
      <VideoCard />
    </div>

    <!-- На телефоне кнопки стоят по 50% ширины, с 640 px — в строку по центру. -->
    <div class="mt-8 grid grid-cols-2 gap-3 sm:flex sm:justify-center">
      <BaseButton variant="secondary" :to="localePath('/rules')">
        {{ t('home.ctaRules') }}
      </BaseButton>
      <BaseButton :to="localePath('/calc')">
        {{ t('home.ctaCalc') }}
      </BaseButton>
    </div>

    <p class="mt-8 text-small text-text-muted">
      <span class="font-semibold text-l">L</span> +
      <span class="font-semibold text-e">E</span> =
      <span class="font-semibold text-text">S</span>, {{ t('home.formula') }}
    </p>
  </section>
</template>
