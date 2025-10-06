/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'nasa-blue': '#0B3D91',
        'earth-green': '#228B22',
        'soil-brown': '#8B4513',
        'water-blue': '#4682B4',
        'crop-yellow': '#FFD700'
      },
      fontFamily: {
        'nasa': ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}