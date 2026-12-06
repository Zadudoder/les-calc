import type { Config } from 'tailwindcss'
import typography from '@tailwindcss/typography'

/**
 * Токен = ссылка на CSS-переменную из `assets/css/main.css`.
 * `rgb(... / <alpha-value>)` — чтобы работали модификаторы прозрачности: `bg-bg/80`.
 * Значения переменных меняются на <html class="dark">, поэтому `dark:` в разметке не нужен.
 */
const token = (name: string): string => `rgb(var(--color-${name}) / <alpha-value>)`

const config: Config = {
  darkMode: 'class',

  content: [
    './app.vue',
    './error.vue',
    './components/**/*.{vue,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './composables/**/*.ts',
    './locales/**/*.ts',
  ],

  theme: {
    extend: {
      colors: {
        'brand-purple': {
          DEFAULT: token('brand-purple'),
          dark: token('brand-purple-dark'),
          soft: token('brand-purple-soft'),
        },
        'brand-green': token('brand-green'),
        'brand-gold': token('brand-gold'),

        bg: token('bg'),
        surface: {
          DEFAULT: token('surface'),
          muted: token('surface-muted'),
        },
        border: token('border'),
        text: {
          DEFAULT: token('text'),
          muted: token('text-muted'),
        },

        l: token('l'),
        e: token('e'),
        conditions: token('conditions'),
        danger: token('danger'),

        'on-brand': token('on-brand'),
        'on-danger': token('on-danger'),
        'on-art': token('on-art'),
        scrim: token('scrim'),

        // Стихии: цвет иконки элемента (design.md §7.6.2).
        el: {
          pyro: token('el-pyro'),
          hydro: token('el-hydro'),
          anemo: token('el-anemo'),
          electro: token('el-electro'),
          dendro: token('el-dendro'),
          cryo: token('el-cryo'),
          geo: token('el-geo'),
        },
      },

      fontFamily: {
        sans: ['"Noto Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },

      fontSize: {
        h1: ['2.5rem', { lineHeight: '3rem', letterSpacing: '-0.02em', fontWeight: '600' }],
        'h1-mobile': ['2rem', { lineHeight: '2.5rem', letterSpacing: '-0.02em', fontWeight: '600' }],
        h2: ['1.75rem', { lineHeight: '2.25rem', fontWeight: '600' }],
        h3: ['1.25rem', { lineHeight: '1.75rem', fontWeight: '600' }],
        label: ['0.75rem', { lineHeight: '1rem', letterSpacing: '0.08em', fontWeight: '500' }],
        body: ['1rem', { lineHeight: '1.625rem' }],
        small: ['0.875rem', { lineHeight: '1.375rem' }],
        caption: ['0.75rem', { lineHeight: '1.125rem' }],
        button: ['1rem', { lineHeight: '1.5rem', fontWeight: '600' }],
      },

      borderRadius: {
        card: '1.5rem',
        inner: '1rem',
        field: '0.75rem',
        pill: '999px',
      },

      boxShadow: {
        soft: 'var(--shadow-soft)',
      },

      maxWidth: {
        page: '75rem',
      },

      // Оформление длинных текстов (страница правил). Цвета — те же токены,
      // поэтому prose автоматически переключается вместе с темой.
      typography: {
        DEFAULT: {
          css: {
            '--tw-prose-body': 'rgb(var(--color-text))',
            '--tw-prose-headings': 'rgb(var(--color-text))',
            '--tw-prose-lead': 'rgb(var(--color-text-muted))',
            '--tw-prose-links': 'rgb(var(--color-brand-purple))',
            '--tw-prose-bold': 'rgb(var(--color-text))',
            '--tw-prose-counters': 'rgb(var(--color-text-muted))',
            '--tw-prose-bullets': 'rgb(var(--color-brand-purple))',
            '--tw-prose-hr': 'rgb(var(--color-border))',
            '--tw-prose-quotes': 'rgb(var(--color-text))',
            '--tw-prose-quote-borders': 'rgb(var(--color-brand-purple))',
            '--tw-prose-captions': 'rgb(var(--color-text-muted))',
            '--tw-prose-code': 'rgb(var(--color-text))',
            '--tw-prose-pre-code': 'rgb(var(--color-text))',
            '--tw-prose-pre-bg': 'rgb(var(--color-surface-muted))',
            '--tw-prose-th-borders': 'rgb(var(--color-border))',
            '--tw-prose-td-borders': 'rgb(var(--color-border))',
            maxWidth: 'none',
          },
        },
      },
    },
  },

  plugins: [typography],
}

export default config
