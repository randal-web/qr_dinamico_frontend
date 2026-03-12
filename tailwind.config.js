/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f5f7ff',
          100: '#ebf0fe',
          200: '#dce4fd',
          300: '#c2cef9',
          400: '#9fb0f4',
          500: '#7587ed',
          600: '#5463e2',
          700: '#424ecf',
          800: '#3841a9',
          900: '#323a88',
          950: '#1d214f',
        },
      }
    },
  },
  plugins: [],
}
