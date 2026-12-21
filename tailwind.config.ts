import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ivory: "rgb(var(--ivory) / <alpha-value>)",
        burgundy: "rgb(var(--burgundy) / <alpha-value>)",
        leather: "rgb(var(--leather) / <alpha-value>)",
        champagne: "rgb(var(--champagne) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        taupe: "rgb(var(--taupe) / <alpha-value>)",
        chocolate: "rgb(var(--chocolate) / <alpha-value>)",
        hairline: "rgb(var(--hairline) / <alpha-value>)",
        stone: "rgb(var(--stone) / <alpha-value>)",
        success: "rgb(var(--success) / <alpha-value>)",
        error: "rgb(var(--error) / <alpha-value>)",
      },
      fontFamily: {
        serif: ["rgb(var(--font-cormorant) / <alpha-value>)", "Georgia", "serif"],
        sans: ["rgb(var(--font-inter) / <alpha-value>)", "system-ui", "sans-serif"],
      },
      borderRadius: { DEFAULT: "2px", sm: "2px", md: "2px", lg: "2px" },
      spacing: { gutter: "var(--gutter)" },
      minHeight: { touch: "44px" },
      minWidth: { touch: "44px" },
    },
  },
  plugins: [],
};
export default config;
