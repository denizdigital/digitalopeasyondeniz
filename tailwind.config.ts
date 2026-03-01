import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Senin mevcut renklerin (koruyoruz)
        ddo: {
          black: "#0B0B0B",
          surface: "#1E1E1E",
          accent: "#1FA5A0",
          white: "#F5F5F5",
        },
        // Premium Dark Mode Renkleri
        premium: {
          bg: "#050505",       // Tam siyah değil, çok koyu gri
          card: "#0A0A0A",     // Kart zemini
          border: "#262626",   // Çok silik border
          text: "#EDEDED",     // Okunabilir beyaz
          sub: "#A1A1AA",      // İkincil metin (Zinc-400)
        }
      },
      // Özel Animasyonlar (Glow için)
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "float": "float 6s ease-in-out infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        }
      }
    },
  },
  plugins: [],
};

export default config;