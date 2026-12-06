<script setup lang="ts">
/**
 * Каркас страницы: пропуск к контенту, шапка, `main`, футер и три глобальных слоя —
 * тосты, подтверждение и запасной диалог буфера. Диалоги по одному на приложение
 * (`useConfirm`, `useClipboard`), поэтому живут здесь, а не в карточке отряда: так
 * их состояние не зависит от того, какая страница открыта, и не дублируется
 * при списке из десяти отрядов.
 */
const { t } = useLocale()
const { request, accept, cancel } = useConfirm()
</script>

<template>
  <div class="flex min-h-dvh flex-col bg-bg text-text">
    <!-- Первый фокусируемый элемент страницы: с клавиатуры сразу можно прыгнуть к контенту. -->
    <a class="skip-link" href="#main">{{ t('skip.toContent') }}</a>

    <AppHeader />

    <!-- tabindex="-1" нужен, чтобы переход по skip-link действительно переводил фокус,
         а не только прокрутку. Контур фокуса у main не убираем — иначе непонятно, куда он ушёл. -->
    <main id="main" tabindex="-1" class="flex-1">
      <slot />
    </main>

    <AppFooter />

    <!-- Живые регионы тостов. Живут в layout, чтобы сообщение можно было показать
         с любой страницы, а не только с калькулятора. -->
    <ToastHost />

    <!-- Один диалог на всё приложение: текст приходит из `useConfirm().confirm()`. -->
    <ConfirmDialog
      :open="request !== null"
      :title="request?.title ?? ''"
      :message="request?.message ?? ''"
      :confirm-label="request?.confirmLabel ?? ''"
      :cancel-label="request?.cancelLabel"
      :tone="request?.tone"
      @confirm="accept"
      @cancel="cancel"
    />

    <!-- Запасной диалог буфера: код, который не удалось скопировать, показывается
         в readonly-поле. Открывается из `useClipboard().showFallback()`. -->
    <ClipboardFallback />
  </div>
</template>
