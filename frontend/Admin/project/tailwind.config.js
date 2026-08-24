/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Cairo', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          50: '#eaf6ee',
          100: '#cbe9d4',
          200: '#a2d8b1',
          300: '#79c78e',
          400: '#4ba869',
          500: '#238a49',
          600: '#0f7a3d',
          700: '#0a6e31',
          800: '#08582a',
          900: '#063f1e',
        },
      },
    },
  },
  plugins: [],
};
