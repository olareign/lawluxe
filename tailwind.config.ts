import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy:         '#1A1A2E',
          'navy-light': '#252540',
          gold:         '#C9A96E',
          'gold-dark':  '#A8843E',
          cream:        '#FAF8F5',
          'cream-dark': '#F0EDE8',
        },
        status: {
          error:   '#C0392B',
          success: '#2D6A4F',
          warning: '#B7791F',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        body:    ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        sm:          '0 1px 3px rgba(26,26,46,0.06)',
        md:          '0 4px 16px rgba(26,26,46,0.08)',
        hover:       '0 8px 24px rgba(26,26,46,0.12)',
        'gold-glow': '0 0 0 3px rgba(201,169,110,0.25)',
      },
      keyframes: {
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition:  '200% 0' },
        },
        fadeInUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        shimmer:      'shimmer 1.5s infinite linear',
        'fade-in-up': 'fadeInUp 0.35s ease-out both',
      },
    },
  },
  plugins: [],
}

export default config
