/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // YouTube-inspired palette
        brand: {
          red: "#FF0000",
          dark: "#CC0000",
        },
        surface: {
          DEFAULT: "#0f0f0f",
          hover: "#272727",
          elevated: "#1f1f1f",
          overlay: "#2d2d2d",
        },
      },
      fontFamily: {
        sans: [
          "Roboto",
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
      },
      aspectRatio: {
        video: "16 / 9",
      },
    },
  },
  plugins: [],
};
