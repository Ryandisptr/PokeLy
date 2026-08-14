/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        oshi: {
          love: '#ff6b9e', // Pink
          dream: '#4a90e2', // Blue
          passion: '#f5a623', // Yellow/Orange
          trainee: '#e74c3c', // Red
          bg: '#1a1a2e',
          card: '#16213e',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
