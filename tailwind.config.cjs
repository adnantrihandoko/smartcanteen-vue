/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{vue,js,ts}'],
  theme: {
    extend: {

      theme: {
        extend: {
          colors: {
            cream: 'var(--cream)',
            white: 'var(--white)',
            line: 'var(--line)',

            green: {
              100: 'var(--green-100)',
              700: 'var(--green-700)',
              800: 'var(--green-800)',
              900: 'var(--green-900)',
            },

            ink: {
              DEFAULT: 'var(--ink)',
              soft: 'var(--ink-soft)',
            },

            on: {
              green: 'var(--on-green)',
              'green-soft': 'var(--on-green-soft)',
            },
          },

          spacing: {
            'design-3': 'var(--space-3)',
            'design-4': 'var(--space-4)',
            'design-5': 'var(--space-5)',
            'design-6': 'var(--space-6)',
          },

          fontSize: {
            'design-xs': 'var(--text-xs)',
            'design-sm': 'var(--text-sm)',
            'design-md': 'var(--text-md)',
            'design-lg': 'var(--text-lg)',
            'design-2xl': 'var(--text-2xl)',
          },

          borderRadius: {
            'design-lg': 'var(--radius-lg)',
            'design-pill': 'var(--radius-pill)',
          },

          boxShadow: {
            'design-card': 'var(--shadow-card)',
          },
        },
      },

      colors: {
        forest: { 900: '#0e3527', 800: '#144936', 700: '#1c5f46', 500: '#3b8566' },
        cream: { DEFAULT: '#f6f0e3', deep: '#ece3cd' },
      },
      fontFamily: { sans: ['Plus Jakarta Sans', 'ui-sans-serif', 'system-ui'] },
      boxShadow: { card: '0 1px 2px rgb(14 53 39 / .05), 0 6px 20px -14px rgb(14 53 39 / .25)' },
    },
  },
  plugins: [],
}
