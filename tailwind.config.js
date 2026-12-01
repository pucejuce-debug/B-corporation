/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Georgia', 'ui-serif', 'serif'],
      },
      colors: {
        ink: '#20221f',
        paper: '#f7f5f0',
        tomato: '#df603d',
        sage: '#73836b',
      },
      boxShadow: {
        card: '0 12px 35px rgba(37, 34, 27, .07)',
      },
    },
  },
  plugins: [],
}
