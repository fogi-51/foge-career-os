import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: { colors: { ink: "#17211d", forest: "#1f6b50", mint: "#e8f3ed", canvas: "#f7f8f6" }, boxShadow: { soft: "0 12px 36px rgba(24, 48, 36, .07)" } } },
  plugins: []
};
export default config;