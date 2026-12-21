import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Dark theme. "navy" is the text scale (light on dark), "surface" the card fill.
        paper: "#07060D",
        surface: "#0F0D1A",
        ink: "#0B0A14",
        navy: { DEFAULT: "#F3F1FF", 700: "#D7D3EE", 500: "#A39FC0", 300: "#6E6A8A" },
        brand: { DEFAULT: "#6A52F5", 600: "#5A41E8", 50: "rgba(122,102,255,0.12)", 100: "rgba(122,102,255,0.28)" },
        grow: { DEFAULT: "#34E3B5", 50: "rgba(52,227,181,0.12)" },
        mint: { DEFAULT: "#3CF2C8", 50: "rgba(60,242,200,0.12)" },
        line: "rgba(255,255,255,0.09)",
      },
      fontFamily: { sans: ["var(--font-sans)", "system-ui", "sans-serif"] },
      borderRadius: { xl: "14px", "2xl": "20px" },
      maxWidth: { content: "72rem" },
    },
  },
  plugins: [],
} satisfies Config;
