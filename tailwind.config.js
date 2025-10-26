/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#1DB954', // Spotify-like green
        secondary: '#191414',
        dark: '#121212',
        'dark-elevated': '#282828',
      },
    },
  },
  plugins: [],
}