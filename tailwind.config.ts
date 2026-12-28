import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          violet: '#6c63ff',
          cyan: '#48c6ef',
          pink: '#ff6b9d',
          dark: '#0d0e1a',
          card: '#12131f',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      animation: {
        flutter: 'flutter 2s infinite alternate ease-in-out',
        'fade-up': 'fadeUp 0.8s ease forwards',
      },
      keyframes: {
        flutter: {
          '0%': { transform: 'rotate(-10deg) scale(1)' },
          '100%': { transform: 'rotate(10deg) scale(1.08)' },
        },
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(30px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
export default config
