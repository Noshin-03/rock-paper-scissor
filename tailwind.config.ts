import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        rock: "#c47464",
        paper: "#c9a361",
        scissors: "#6fa98c",
        ink: "#e9ebef",
        "ink-dim": "#8b93a1",
        panel: "#20242c",
        "panel-2": "#2a2f38",
        bg: "#15181e",
        "bg-deep": "#101317",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
      },
      keyframes: {
        pop: {
          "0%": { transform: "scale(0.4)", opacity: "0" },
          "60%": { transform: "scale(1.15)", opacity: "1" },
          "100%": { transform: "scale(1)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "slide-up": {
          "0%": { transform: "translateY(12px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
      },
      animation: {
        pop: "pop 0.35s ease",
        "fade-in": "fade-in 0.2s ease",
        "slide-up": "slide-up 0.3s ease",
      },
    },
  },
  plugins: [],
};

export default config;
