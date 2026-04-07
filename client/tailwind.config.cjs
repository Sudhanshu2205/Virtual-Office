/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        cosmos: {
          950: "#0d0a14",
          900: "#120f1f",
          850: "#171328",
          800: "#1c1831",
          700: "#2a2344",
          600: "#433766",
          500: "#5f4f8c",
          300: "#b5acd7",
          200: "#d9d2ee"
        }
      },
      boxShadow: {
        panel: "0 24px 80px rgba(6, 4, 13, 0.45)"
      },
      fontFamily: {
        sans: ['"Avenir Next"', '"Trebuchet MS"', '"Segoe UI"', "sans-serif"],
        display: ['"Gill Sans"', '"Avenir Next"', '"Trebuchet MS"', "sans-serif"]
      }
    }
  },
  plugins: []
};

