/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--ui-font)'],
      },
      colors: {
        slate: {
          50: 'rgb(var(--ui-background) / <alpha-value>)',
          200: 'rgb(var(--ui-border) / <alpha-value>)',
          500: 'rgb(var(--ui-muted) / <alpha-value>)',
          900: 'rgb(var(--ui-text) / <alpha-value>)',
        },
        emerald: {
          500: 'rgb(var(--ui-accent) / <alpha-value>)',
          700: 'rgb(var(--ui-primary) / <alpha-value>)',
          800: 'rgb(var(--ui-primary-hover) / <alpha-value>)',
        },
      },
      fontWeight: {
        black: '800',
      },
      boxShadow: {
        soft: 'var(--ui-shadow)',
        card: 'var(--ui-shadow)',
      },
    },
  },
}
