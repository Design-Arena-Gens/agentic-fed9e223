import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        backdrop: "#0B0D21",
        accent: {
          DEFAULT: "#FF3366",
          muted: "#FF85A1"
        }
      }
    }
  },
  plugins: []
};

export default config;
