/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{vue,js}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eefdfa",
          500: "#0f766e",
          600: "#0a5d57"
        }
      }
    }
  },
  plugins: []
};
