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
        background: "var(--background)",
        foreground: "var(--foreground)",

        primary: "#635bff",
        secondary: "#432ad8",
        "dark-primary": "#161616",
        "dark-secondary": "#2e2e2e",
        "dark-tertiary": "#1a1a1a",
        "dark-alternative": "#1f1f1f",
        "dark-selection": "#313131",
        surface: "#212121",
        white: "#fff",
        error: "#f00",
      },
      textColor: {
        primary: "#b4b4b4",
        secondary: "#898989",
        "primary-color": "#635bff",
        code: "#EB5757",
      },
      fontSize: {
        xs: "10px",
        sm: "12px",
        data: "13px",
        base: "14px",
        lg: "16px",
        xl: "18px",
        "2xl": "22px",
        "3xl": "28px",
        "4xl": "34px",
        "5xl": "46px",
        "6xl": "62px",
        "7xl": "70px",
      },
    },
  },
  plugins: [],
};
export default config;
