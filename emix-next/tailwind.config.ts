import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#090b10",
        panel: "#11151d",
        line: "rgba(255,255,255,.09)",
        accent: "#e83d45",
        gold: "#d7b477"
      },
      boxShadow: {
        glow: "0 0 50px rgba(232,61,69,.15)"
      }
    }
  },
  plugins: []
};

export default config;
