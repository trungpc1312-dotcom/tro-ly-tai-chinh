/** @type {import('tailwindcss').Config} */
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: v('primary'),
        accent: v('accent'),
        'on-tone': v('on-tone'),
        'on-primary': v('on-primary'),
        bg: v('bg'),
        surface: v('surface'),
        ink: v('ink'),
        muted: v('muted'),
        line: v('line'),
        chip: v('chip'),
        income: v('income'),
        expense: v('expense'),
      },
      fontFamily: {
        sans: ['var(--font-family, "Be Vietnam Pro")', '"Be Vietnam Pro"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  safelist: ['text-income', 'text-expense', 'bg-income', 'bg-expense', 'ring-income', 'ring-expense'],
  plugins: [],
}
