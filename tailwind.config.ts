import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {

    extend: {
      spacing: {
        3: "0.75rem",
        6: "1.5rem",
        20: "5rem",
      },
      colors: {
        navy: "#0A0F1E",
        accent: "#00FF87",
        card: "#141B2D",
        muted: "#9BA8C0",
        border: "#1E2A3A",
      },
      fontFamily: {
        heading: ["var(--font-heading)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideInRight: {
          "0%": { opacity: "0", transform: "translateX(24px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        slideInUp: {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideDown: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(0)" },
        },
        slideUp: {
          "0%": { transform: "translateY(0)" },
          "100%": { transform: "translateY(-100%)" },
        },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "20%, 60%": { transform: "translateX(-6px)" },
          "40%, 80%": { transform: "translateX(6px)" },
        },
        gridMove: {
          "0%": { backgroundPosition: "0 0" },
          "100%": { backgroundPosition: "48px 48px" },
        },
        confettiFall: {
          "0%": { transform: "translateY(-10vh) rotate(0deg)", opacity: "1" },
          "100%": { transform: "translateY(110vh) rotate(720deg)", opacity: "0.6" },
        },
        pulseScale: {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.1)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        fade: "fadeIn 0.6s ease-out forwards",
        "fade-delay-1": "fadeIn 0.6s ease-out 0.1s forwards",
        "fade-delay-2": "fadeIn 0.6s ease-out 0.2s forwards",
        "fade-delay-3": "fadeIn 0.6s ease-out 0.3s forwards",
        "fade-delay-4": "fadeIn 0.6s ease-out 0.4s forwards",
        "slide-in": "slideInRight 0.35s ease-out forwards",
        "slide-in-up": "slideInUp 0.35s ease-out forwards",
        "slide-down": "slideDown 0.3s ease-out forwards",
        "slide-up-out": "slideUp 0.3s ease-in forwards",
        shake: "shake 0.4s ease-in-out",
        "grid-move": "gridMove 20s linear infinite",
        confetti: "confettiFall 3s linear forwards",
        "score-pulse": "pulseScale 0.25s ease-out",
        shimmer: "shimmer 1.5s infinite",
      },
    },
  },
  plugins: [],
};

export default config;
