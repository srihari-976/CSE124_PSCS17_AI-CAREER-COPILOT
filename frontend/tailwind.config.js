/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
        },
        gov: {
          blue: '#1e3a8a', // Deep Navy
          orange: '#ff9933', // Saffron
          green: '#138808', // India Green
          light: '#f8fafc', // Light Gray/White
        }
      }
    },
  },
  plugins: [],
}