import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#f5efe6",
        ink: "#1f1d1a",
        accent: "#cb5c2c",
        olive: "#5d6b2d",
        sand: "#e5d5bb"
      },
      fontFamily: {
        display: ["Georgia", "serif"],
        body: ["'Trebuchet MS'", "sans-serif"]
      }
    }
  },
  plugins: []
};

export default config;
