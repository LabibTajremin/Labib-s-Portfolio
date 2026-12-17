import type { Config } from "tailwindcss";

const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: ["class"],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./data/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"]
      },
      colors: {
        bg: token("bg"),
        surface: token("surface"),
        fg: token("fg"),
        muted: token("muted"),
        line: token("line"),
        elevated: token("elevated"),
        "line-strong": token("line-strong"),
        field: token("field"),
        accent: token("accent"),
        "on-accent": token("on-accent"),
        highlight: token("highlight"),
        danger: token("danger"),
        shadow: token("shadow"),
        scrim: token("scrim"),
        "on-scrim": token("on-scrim")
      }
    }
  },
  plugins: []
};

export default config;
