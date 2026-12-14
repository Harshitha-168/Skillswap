/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#6C4CF1",
        "dark-purple": "#39216D",
        "light-purple": "#F2EEFF",
        "brand-blue": "#4385F5",
        surface: "#F8F9FC",
        ink: "#20213A"
      }
    }
  },
  plugins: []
};
