/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        fairway: {
          50: '#f1f8f1',
          100: '#dcedda',
          200: '#bcd9b7',
          300: '#8fbe87',
          400: '#5e9d54',
          500: '#3f8035',
          600: '#2f6628',
          700: '#275221',
          800: '#21421d',
          900: '#1c371a',
        },
        sand: {
          50: '#fbf7ee',
          100: '#f5ecd0',
          200: '#ebd9a1',
          300: '#dcbf6c',
          400: '#cba846',
          500: '#b08e32',
          600: '#8d6f28',
          700: '#705624',
        },
        scorecard: '#fdfaf2',
        bogey: '#c2342f',
      },
      fontFamily: {
        sans: ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Bricolage Grotesque"', '"Inter"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
