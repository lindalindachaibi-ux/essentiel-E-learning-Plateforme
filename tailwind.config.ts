import type { Config } from "tailwindcss";

// Palette reprise de la charte graphique Essenti'Elle
// https://charte-graphique-essentielle.netlify.app/
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        olive: {
          50: "#f5f6ee",
          100: "#e8ead6",
          200: "#d2d7ae",
          300: "#b3bd80",
          400: "#96a45c",
          500: "#7a8a44", // olive principal
          600: "#5f6c35",
          700: "#4a542b",
          800: "#3c4324",
          900: "#333820",
        },
        beige: {
          50: "#fdfbf6",
          100: "#f8f1e4", // fond principal
          200: "#f0e4cc",
          300: "#e3d1a8",
          400: "#d3b87d",
          500: "#c3a05a",
        },
        gold: {
          400: "#d4af6a",
          500: "#c19a4b", // or / accent
          600: "#a67f38",
          700: "#8a6a2f",
        },
        ink: "#2c2a24", // texte principal, proche noir chaud
      },
      fontFamily: {
        serif: ["'Cormorant Garamond'", "serif"], // titres
        script: ["Tangerine", "cursive"], // accents / signature
        sans: ["Montserrat", "sans-serif"], // corps de texte, UI
      },
      borderRadius: {
        card: "0.75rem",
      },
    },
  },
  plugins: [],
};

export default config;
