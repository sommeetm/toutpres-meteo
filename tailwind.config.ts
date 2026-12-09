import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        sable: "#FFF8EE",
        surface: "#FFFFFF",
        line: "#E8DFD0",
        ink: "#1B2A3A",
        "ink-soft": "#566273",
        primary: "#0F4C5C",
        "primary-tint": "#E6F0F6",
        amber: "#F59E0B",
        "amber-tint": "#FDEBD3",
        "amber-ink": "#8A4A00",
        territoire: "#0B6B5D",
        "territoire-tint": "#DDF1EC",
        agenda: "#8A4A00",
        "agenda-tint": "#FDEBD3",
        meteo: "#1F5F94",
        "meteo-tint": "#E1EEF8",
        balades: "#6B4E9B",
        "balades-tint": "#EEE8F6",
        ok: "#1E7A4F",
        warn: "#B45309",
        danger: "#9B2C1F",
        nuit: "#0F2236",
        "nuit-surface": "#16324B",
        "nuit-ink": "#F3F6FA",
        "nuit-soft": "#B8C7D9",
        "nuit-accent": "#8CC8F0",
      },
      fontFamily: {
        display: ["var(--font-nunito)", "Nunito", "sans-serif"],
        sans: ["var(--font-inter)", "Inter", "sans-serif"],
      },
      fontSize: {
        h1: ["1.875rem", { lineHeight: "1.2", fontWeight: "800" }],
        h2: ["1.25rem", { lineHeight: "1.3", fontWeight: "700" }],
        card: ["1.125rem", { lineHeight: "1.35", fontWeight: "700" }],
        body: ["1rem", { lineHeight: "1.55" }],
        small: ["0.875rem", { lineHeight: "1.4" }],
      },
      borderRadius: {
        card: "24px",
        control: "16px",
      },
      boxShadow: {
        card: "0 10px 28px -12px rgba(27, 42, 58, 0.14)",
      },
    },
  },
  plugins: [],
};

export default config;
