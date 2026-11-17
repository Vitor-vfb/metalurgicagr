import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/contexts/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        grafite: {
          DEFAULT: "#292D30",
          hover: "#1E2124",
          muted: "#5A6065",
        },
        fundo: {
          DEFAULT: "#F4F5F3",
        },
        superficie: {
          DEFAULT: "#FFFFFF",
        },
        primaria: {
          DEFAULT: "#526B60",
          hover: "#43584F",
          light: "#EAF0ED",
        },
        alerta: {
          DEFAULT: "#D49A42",
          light: "#FDF6EB",
        },
        critico: {
          DEFAULT: "#C64B45",
          light: "#FBECEB",
        },
        borda: {
          DEFAULT: "#E2E4E1",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
