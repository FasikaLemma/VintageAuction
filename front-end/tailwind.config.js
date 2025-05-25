/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
  extend: {
    fontFamily: {
      playfair: ["'Playfair Display'", "serif"],
    },
      screens: {
      "max-sm": { max: "640px" },
      "max-md": { max: "768px" },
      "max-lg": { max: "1024px" },
      "max-xl": { max: "1280px" },
      "max-2xl": { max: "1536px" },
      "sm": "640px",
      "md": "768px",
      "lg": "1024px",
      "xl": "1280px",
      "2xl": "1536px",
      // Custom ranges
      tablet: { min: "765px", max: "920px" },
      laptop: { min: "1100px", max: "1550px" },
      desktop: { min: "1560px" },
      "xl-desktop": { min: "1890px" },
      
      },
      
  },
  },
  plugins: [],
};
