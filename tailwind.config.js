/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50:  '#eef2f7',
          100: '#d5e0ec',
          200: '#adc2d9',
          300: '#7a9dbe',
          400: '#4e7aa3',
          500: '#2f5f88',
          600: '#1e3a5f',
          700: '#162c4a',
          800: '#0f1f35',
          900: '#0a1520',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
