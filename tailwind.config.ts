import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: {
    colors: { ink: "#17211d", muted: "#727b75", paper: "#f7f7f2", accent: "#d9f36a", line: "#e7e9e3" },
    fontFamily: { sans: ["Arial", "Helvetica", "sans-serif"] }
  }},
  plugins: []
};
export default config;
