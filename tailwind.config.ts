import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        rock: "#ff5d5d",
        paper: "#ffb703",
        scissors: "#06d6a0",
        ink: "#f4f0ff",
        "ink-dim": "#b9aede",
        panel: "#2a1a4a",
        "panel-2": "#332059",
        bg: "#1c1132",
        "bg-deep": "#140c24",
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
