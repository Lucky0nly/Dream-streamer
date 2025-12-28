/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Custom neon colors can go here
        neon: {
          purple: '#b00b69', 
          blue: '#00f0ff',
        }
      }
    },
  },
  plugins: [],
}
