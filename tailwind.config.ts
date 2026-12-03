import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0a0a0a",
        ink: "#ededed",
        accent: "#c6ff5a", // wrapped-ish lime
        accent2: "#ff6ec7",
      },
      fontFamily: {
        display: ["ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "Helvetica Neue", "Arial"],
      },
      boxShadow: {
        glow: "0 0 40px rgba(198,255,90,0.25)",
      },
    },
  },
  plugins: [],
};
export default config;
