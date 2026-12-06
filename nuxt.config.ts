import svgLoader from 'vite-svg-loader'

const SITE_URL = 'https://les.zadudoder.ru'
const COMPATIBILITY_DATE = '2026-12-06'

/**
 * Шрифты лежат в `public/fonts` (копии из `@fontsource/noto-sans`), поэтому пути
 * стабильные и их можно предзагрузить. Подробности — в `assets/css/fonts.css`.
 */
const FONT_PRELOAD = [
  { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/noto-sans-cyrillic-400-normal.woff2', crossorigin: 'anonymous' },
  { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/noto-sans-cyrillic-600-normal.woff2', crossorigin: 'anonymous' },
  { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/noto-sans-latin-400-normal.woff2', crossorigin: 'anonymous' },
  { rel: 'preload', as: 'font', type: 'font/woff2', href: '/fonts/noto-sans-latin-600-normal.woff2', crossorigin: 'anonymous' },
] as const

export default defineNuxtConfig({
  ssr: true,
  compatibilityDate: COMPATIBILITY_DATE,
  devtools: { enabled: true },

  app: {
    baseURL: '/',
    head: {
      // Язык по умолчанию для HTML. На SSR-страницах app.vue пересчитывает его из адреса;
      // у /calc (SPA) сервер отдаёт оболочку без рендера, и этот lang — единственный.
      htmlAttrs: { lang: 'ru' },
      // Запасной заголовок для страниц без своего (каждая страница шага 2 задаёт полный
      // через usePageSeo, поэтому titleTemplate «%s — LES» убран: он дублировал бы «LES»).
      title: 'LES — калькулятор отрядов',
      meta: [
        { charset: 'utf-8' },
        // viewport-fit=cover нужен, чтобы `env(safe-area-inset-*)` в правой панели
        // и шапке были не нулевыми на iPhone с вырезом (шаг 8, §3.7).
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'color-scheme', content: 'light dark' },
        { name: 'theme-color', content: '#FBF7FF', media: '(prefers-color-scheme: light)' },
        { name: 'theme-color', content: '#0F0A18', media: '(prefers-color-scheme: dark)' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/icon.svg' },
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico', sizes: 'any' },
        { rel: 'apple-touch-icon', href: '/icon-192.png' },
        { rel: 'manifest', href: '/site.webmanifest' },
        ...FONT_PRELOAD,
      ],
    },
  },

  css: ['~/assets/css/fonts.css'],

  // Имена компонентов — по имени файла, без префикса папки: components/layout/AppHeader.vue
  // используется в разметке как <AppHeader>, а не <LayoutAppHeader>.
  // Имена файлов в дереве проекта уникальны, коллизий нет.
  components: [{ path: '~/components', pathPrefix: false }],

  modules: ['@nuxtjs/tailwindcss', '@nuxtjs/color-mode', '@nuxt/icon'],

  tailwindcss: {
    cssPath: '~/assets/css/main.css',
    configPath: 'tailwind.config.ts',
    viewer: false,
  },

  colorMode: {
    preference: 'system',
    fallback: 'light',
    classSuffix: '',
    storageKey: 'les-theme',
    disableTransition: true,
    persistOnLoad: true,
  },

  icon: {
    mode: 'svg',
    serverBundle: 'local',
    clientBundle: { scan: true, sizeLimitKb: 64 },
  },

  runtimeConfig: {
    public: {
      siteUrl: SITE_URL,
      // Ссылка на GitHub в футере (решение 0.5): публичный репозиторий.
      repoUrl: 'https://github.com/Zadudoder/les-calc',
    },
  },

  routeRules: {
    // Калькулятор целиком живёт в localStorage и не имеет SEO-контента — рендерим только на клиенте.
    '/calc': { ssr: false },
    '/en/calc': { ssr: false },
  },

  // Прод — статика на GitHub Pages: workflow собирает с `NITRO_PRESET=github-pages`
  // (пресет сам добавляет 404.html и .nojekyll). Локально `pnpm build` без env —
  // node-server для `pnpm preview`, `pnpm generate` — static по умолчанию.
  // Жёсткий preset в конфиге ломал генерацию статики: получался пустой .output/public.
  nitro: {
    prerender: {
      routes: ['/', '/rules', '/calc', '/en', '/en/rules', '/en/calc'],
    },
  },

  typescript: {
    strict: true,
    typeCheck: false,
  },

  vite: {
    plugins: [svgLoader()],
  },
})
