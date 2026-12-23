import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Full espresso palette ("espresso" in the design files)
        z: { bg: "#F3EEE6", ink: "#1A1511", muted: "#6B5E52", dark: "#17120E", dink: "#EDE5D8", dmuted: "#D3C8B8", accent: "#9A5B2E", accentd: "#C98F57", line: "#DDD3C4", alt: "#E8DFD0", ta1: "#D8C7B0", ta2: "#C4AD90", tb1: "#3B2A1E", tb2: "#241912" },
        ivory: "rgb(var(--ivory) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        taupe: "rgb(var(--taupe) / <alpha-value>)",
        hairline: "rgb(var(--hairline) / <alpha-value>)",
        stone: "rgb(var(--stone) / <alpha-value>)",
        success: "rgb(var(--success) / <alpha-value>)",
        error: "rgb(var(--error) / <alpha-value>)",
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        jost: ["var(--font-jost)", "system-ui", "sans-serif"],
        sans: ["var(--font-jost)", "system-ui", "sans-serif"],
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
