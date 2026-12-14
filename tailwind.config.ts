import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {
  darkMode: ["class"],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: { "2xl": "1400px" },
    },
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        coral: {
          DEFAULT: "hsl(var(--coral))",
          foreground: "hsl(var(--coral-foreground))",
        },
        sun: {
          DEFAULT: "hsl(var(--sun))",
          foreground: "hsl(var(--sun-foreground))",
        },
        ink: {
          DEFAULT: "hsl(var(--ink))",
          foreground: "hsl(var(--ink-foreground))",
        },
        outline: "hsl(var(--outline))",
        grape: {
          DEFAULT: "hsl(var(--grape))",
          foreground: "hsl(var(--grape-foreground))",
        },
        leaf: {
          DEFAULT: "hsl(var(--leaf))",
          foreground: "hsl(var(--leaf-foreground))",
        },
        sky: {
          DEFAULT: "hsl(var(--sky))",
          foreground: "hsl(var(--sky-foreground))",
        },
        bubblegum: {
          DEFAULT: "hsl(var(--bubblegum))",
          foreground: "hsl(var(--bubblegum-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 6px)",
        sm: "calc(var(--radius) - 10px)",
      },
      boxShadow: {
        // Hard, offset "sticker" shadows in the outline ink.
        "pop-sm": "2px 2px 0 0 hsl(var(--outline))",
        pop: "4px 4px 0 0 hsl(var(--outline))",
        "pop-lg": "6px 6px 0 0 hsl(var(--outline))",
        // Older names map onto the cartoon shadows so existing screens match.
        soft: "4px 4px 0 0 hsl(var(--outline))",
        lift: "6px 6px 0 0 hsl(var(--outline))",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        wiggle: {
          "0%, 100%": { transform: "rotate(-4deg)" },
          "50%": { transform: "rotate(4deg)" },
        },
        drift: {
          from: { transform: "translateX(-12%)" },
          to: { transform: "translateX(12%)" },
        },
        "pop-in": {
          "0%": { opacity: "0", transform: "scale(0.85) translateY(8px)" },
          "70%": { opacity: "1", transform: "scale(1.03)" },
          "100%": { transform: "scale(1)" },
        },
        wave: {
          "0%, 60%, 100%": { transform: "rotate(0deg)" },
          "10%, 30%": { transform: "rotate(16deg)" },
          "20%, 40%": { transform: "rotate(-10deg)" },
        },
        blink: {
          "0%, 92%, 100%": { transform: "scaleY(1)" },
          "95%": { transform: "scaleY(0.1)" },
        },
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        float: "float 4s ease-in-out infinite",
        "float-slow": "float 6s ease-in-out infinite",
        wiggle: "wiggle 2.5s ease-in-out infinite",
        drift: "drift 14s ease-in-out infinite alternate",
        "drift-slow": "drift 22s ease-in-out infinite alternate",
        "pop-in": "pop-in 0.45s cubic-bezier(.2,.9,.3,1.2) both",
        wave: "wave 2.4s ease-in-out infinite",
        blink: "blink 5s ease-in-out infinite",
        "spin-slow": "spin 18s linear infinite",
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
