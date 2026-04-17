/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Barlow Condensed"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        court: {
          950: '#050d14',
          900: '#0a1520',
          800: '#0f2030',
          700: '#163045',
          600: '#1e4060',
        },
        pickle: {
          400: '#f0e040',
          500: '#e8d520',
          600: '#c8b800',
        },
        teal: {
          400: '#2dd4bf',
          500: '#14b8a6',
        },
      },
    },
  },
  plugins: [],
}
