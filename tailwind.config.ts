import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy:          '#1A1A2E',
          'navy-light':  '#252540',
          'navy-muted':  '#2E2E4A',
          gold:          '#C9A96E',
          'gold-light':  '#D9BF94',
          'gold-dark':   '#A8843E',
          cream:         '#FAF8F5',
          'cream-dark':  '#F0EDE8',
        },
        gray: {
          100: '#F5F4F1',
          200: '#E8E6E1',
          300: '#CCC9C2',
          400: '#A8A49C',
          500: '#6B6A6A',
          600: '#4A4A4A',
          700: '#333333',
          800: '#1E1E1E',
        },
        status: {
          success:       '#2D6A4F',
          'success-bg':  '#EAF4EE',
          warning:       '#B7791F',
          'warning-bg':  '#FEF3C7',
          error:       '#C0392B',
          'error-bg':    '#FDEDED',
        },
        whatsapp: {
          DEFAULT: '#25D366',
          dark:    '#1DA851',
        },
      },
      fontFamily: {
        display: ['var(--font-display)', 'Georgia', 'serif'],
        body:    ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '1rem' }],
      },
      boxShadow: {
        sm:          '0 1px 3px rgba(26,26,46,0.06), 0 1px 2px rgba(26,26,46,0.04)',
        md:          '0 4px 16px rgba(26,26,46,0.08), 0 2px 6px rgba(26,26,46,0.05)',
        hover:       '0 8px 24px rgba(26,26,46,0.12), 0 4px 8px rgba(26,26,46,0.06)',
        'gold-glow': '0 0 0 3px rgba(201,169,110,0.25)',
      },
      borderRadius: {
        sm: '4px',
        md: '8px',
        lg: '12px',
        xl: '16px',
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'spring':   'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
      transitionDuration: {
        '150': '150ms',
        '250': '250ms',
        '400': '400ms',
      },
      keyframes: {
        fadeInUp: {
          from: { opacity: '0', transform: 'translateY(20px)' },
          to:   { opacity: '1', transform: 'translateY(0)'    },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition:  '200% 0' },
        },
      },
      animation: {
        'fade-in-up': 'fadeInUp 0.4s cubic-bezier(0.16,1,0.3,1) both',
        shimmer:      'shimmer 1.5s infinite linear',
      },
    },
  },
  plugins: [],
}

export default config
