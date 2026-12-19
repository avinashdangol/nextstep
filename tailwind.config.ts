import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FAF8F4",
        navy: { DEFAULT: "#0F1B33", 700: "#1E2B47", 500: "#4A5570", 300: "#8D94A6" },
        brand: { DEFAULT: "#2457D6", 600: "#1D47B3", 50: "#EEF3FE", 100: "#DCE6FC" },
        grow: { DEFAULT: "#1F8A5B", 50: "#EAF6F0" },
        line: "#E7E3DA",
      },
      fontFamily: { sans: ["var(--font-sans)", "system-ui", "sans-serif"] },
      borderRadius: { xl: "14px", "2xl": "20px" },
      maxWidth: { content: "72rem" },
    },
  },
  plugins: [],
} satisfies Config;
