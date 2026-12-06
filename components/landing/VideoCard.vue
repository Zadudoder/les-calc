<script setup lang="ts">
import { computed, ref } from 'vue'

/**
 * «Фасад» видео: до клика по Play — локальный постер и кнопка, после клика —
 * iframe `youtube-nocookie.com`. Так до клика браузер не делает ни одного запроса
 * к YouTube и не ставит его cookie.
 *
 * `isPlaying` — обычный `ref`, стартует с `false` и на сервере, и в браузере,
 * поэтому hydration не расходится. Ни `window`, ни `Date`, ни `Math.random`
 * в setup нет — это важно: такой код выполняется и на сервере.
 */
const { t } = useLocale()

const VIDEO_ID = 'va7BzH8Q6i0'
const VIDEO_URL = `https://youtu.be/${VIDEO_ID}?si=GbKN9Xuayp0N-czF`

const isPlaying = ref(false)

/** `youtube-nocookie` — тот же плеер, но cookie не ставятся до начала просмотра. */
const embedUrl = computed(
  () => `https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&rel=0`,
)
</script>

<template>
  <BaseCard :padded="false" class="overflow-hidden">
    <div class="p-3 sm:p-4">
      <p class="flex items-center gap-2 px-1 text-label uppercase text-text-muted">
        <span class="size-1.5 rounded-full bg-brand-purple" aria-hidden="true" />
        {{ t('home.videoLabel') }}
      </p>

      <div class="relative mt-2 aspect-video overflow-hidden rounded-inner bg-surface-muted">
        <iframe
          v-if="isPlaying"
          :src="embedUrl"
          :title="t('home.videoTitle')"
          class="absolute inset-0 size-full"
          allow="autoplay; encrypted-media; picture-in-picture; web-share"
          referrerpolicy="strict-origin-when-cross-origin"
          allowfullscreen
        />

        <template v-else>
          <img
            src="/video/miron.jpg"
            alt=""
            width="1280"
            height="720"
            fetchpriority="high"
            class="absolute inset-0 size-full object-cover"
          >
          <!-- scrim — затемнение: он остаётся тёмным и в светлой, и в тёмной теме,
               поэтому белая кнопка читается на любом кадре. -->
          <span class="absolute inset-0 bg-scrim/35" aria-hidden="true" />

          <button
            type="button"
            :aria-label="t('home.videoPlay')"
            :title="t('home.videoPlay')"
            class="absolute inset-0 flex items-center justify-center"
            @click="isPlaying = true"
          >
            <span
              class="grid size-16 place-items-center rounded-full bg-surface text-brand-purple shadow-soft transition-colors hover:bg-brand-purple-soft"
            >
              <Icon name="lucide:play" class="ml-1 size-7" aria-hidden="true" />
            </span>
          </button>
        </template>
      </div>

      <p class="mt-2 text-center">
        <a
          :href="VIDEO_URL"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex min-h-11 items-center text-small font-medium text-brand-purple transition-colors hover:text-brand-purple-dark"
        >
          {{ t('home.videoFallback') }}
          <span class="sr-only">({{ t('common.newTab') }})</span>
        </a>
      </p>
    </div>
  </BaseCard>
</template>
