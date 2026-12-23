import type { Config } from "tailwindcss";

// From Hello to Shipped — brand palette mirrors the books (WM-1 warm teal).
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FBF8F1",
        ink: {
          DEFAULT: "#1E2B28",
          soft: "#5A6862",
          faint: "#8A958F",
        },
        brand: {
          50: "#F0F9F7",
          100: "#E4F1EF",
          200: "#C4E2DD",
          300: "#8FC6BD",
          400: "#4BA495",
          500: "#15857A",
          600: "#116B62",
          700: "#0F6E66",
          800: "#0C514B",
          900: "#0A3F3A",
        },
        accent: {
          DEFAULT: "#FF6A3B",
          soft: "#FFE4D9",
          ink: "#B3541E",
        },
        gold: {
          DEFAULT: "#D4A030",
          soft: "#FAEFD6",
          ink: "#8A6415",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "Consolas", "monospace"],
      },
      borderRadius: {
        lg: "0.75rem",
        xl: "1.25rem",
      },
      boxShadow: {
        card: "0 1px 2px rgb(23 40 36 / 0.08), 0 8px 24px rgb(23 40 36 / 0.08)",
        lift: "0 2px 4px rgb(23 40 36 / 0.10), 0 12px 32px rgb(23 40 36 / 0.14)",
      },
      keyframes: {
        "rise-in": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "rise-in": "rise-in 0.4s cubic-bezier(0.22, 1, 0.36, 1) both",
      },
    },
  },
  plugins: [],
} satisfies Config;
