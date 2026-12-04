const plugin = require("tailwindcss-animate");

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./app/**/*.{js,jsx}",
    "./src/**/*.{js,jsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        /* LeanPort LMS design-system tokens (see src/styles/leanport.css) */
        lp: {
          canvas: "var(--lp-canvas)",
          surface: "var(--lp-surface)",
          sunken: "var(--lp-surface-sunken)",
          hover: "var(--lp-surface-hover)",
          border: "var(--lp-border)",
          "border-strong": "var(--lp-border-strong)",
          ink: "var(--lp-ink)",
          "ink-muted": "var(--lp-ink-muted)",
          "ink-subtle": "var(--lp-ink-subtle)",
          primary: "var(--lp-primary)",
          "primary-hover": "var(--lp-primary-hover)",
          "primary-soft": "var(--lp-primary-soft)",
          "primary-ink": "var(--lp-primary-ink)",
          accent: "var(--lp-accent)",
          "accent-soft": "var(--lp-accent-soft)",
          "accent-ink": "var(--lp-accent-ink)",
          success: "var(--lp-success)",
          "success-soft": "var(--lp-success-soft)",
          warning: "var(--lp-warning)",
          "warning-soft": "var(--lp-warning-soft)",
          danger: "var(--lp-danger)",
          "danger-hover": "var(--lp-danger-hover)",
          "danger-soft": "var(--lp-danger-soft)",
          info: "var(--lp-info)",
          "info-soft": "var(--lp-info-soft)",
          sidebar: "var(--lp-sidebar)",
          "sidebar-hover": "var(--lp-sidebar-hover)",
          "sidebar-active": "var(--lp-sidebar-active)",
          "sidebar-ink": "var(--lp-sidebar-ink)",
          "sidebar-muted": "var(--lp-sidebar-muted)",
          "sidebar-accent": "var(--lp-sidebar-accent)",
        },
        /* Neutral + semantic scales aligned to the design-system values so
           existing utility classes (slate/gray/emerald/rose/amber/...) resolve
           to the LeanPort palette. Unlisted shades keep Tailwind defaults. */
        slate: {
          50: "#f5f7fb", 100: "#eef2f8", 200: "#e3e8f0", 400: "#7d889b",
          500: "#5d6878", 600: "#475569", 900: "#0f172a",
        },
        gray: {
          50: "#f5f7fb", 100: "#eef2f8", 200: "#e3e8f0", 300: "#cbd5e1",
          400: "#7d889b", 500: "#5d6878", 600: "#475569", 700: "#334155",
          800: "#1e293b", 900: "#0f172a",
        },
        blue: { 50: "#e8f0fe", 600: "#2563eb", 700: "#1d4ed8" },
        sky: { 50: "#e0f2fe", 500: "#0ea5e9", 800: "#075985" },
        emerald: { 50: "#e7f6ec", 600: "#127536", 700: "#127536" },
        green: { 50: "#e7f6ec", 600: "#127536", 700: "#127536" },
        rose: { 50: "#fdecec", 600: "#c81e1e", 700: "#a31616" },
        red: { 50: "#fdecec", 600: "#c81e1e", 700: "#a31616" },
        amber: { 50: "#fef3e2", 600: "#b45309", 700: "#b45309" },
        indigo: { 50: "#eef0ff", 600: "#4f46e5" },
        success: {
          DEFAULT: "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))",
        },
        warning: {
          DEFAULT: "hsl(var(--warning))",
          foreground: "hsl(var(--warning-foreground))",
        },
        info: {
          DEFAULT: "hsl(var(--info))",
          foreground: "hsl(var(--info-foreground))",
        },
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
        danger: {
          DEFAULT: "hsl(var(--danger))",
          foreground: "hsl(var(--danger-foreground))",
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
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      /* Design-system radii: xs 4 · sm 8 · md 10 · lg 14 · xl 20 */
      borderRadius: {
        xs: "var(--lp-radius-xs)",
        sm: "var(--lp-radius-sm)",
        md: "var(--lp-radius-md)",
        lg: "var(--lp-radius-lg)",
        xl: "var(--lp-radius-lg)",
        "2xl": "var(--lp-radius-lg)",
        "3xl": "var(--lp-radius-xl)",
      },
      boxShadow: {
        xs: "var(--lp-shadow-xs)",
        sm: "var(--lp-shadow-sm)",
        md: "var(--lp-shadow-md)",
        lg: "var(--lp-shadow-lg)",
        xl: "var(--lp-shadow-lg)",
      },
      fontSize: {
        /* Design type scale. Tailwind defaults already match: xs 12/16, sm 14/20 (body),
           2xl 24/32, 3xl 30/36 (stat value). Only the sizes that differ are set here. */
        // (13/18 secondary text and 26/34 page title use arbitrary values, e.g. text-[13px],
        //  so tailwind-merge classifies them as font sizes, not colours)
        "2xs": ["11px", "16px"],   // overline / table header
        base: ["15px", "22px"],    // card title
        lg: ["18px", "26px"],      // modal title
      },
      keyframes: {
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
      },
      fontFamily: {
        /* LeanPort design system: Inter + JetBrains Mono.
           `graphik` / `monserrat` aliases kept so existing class names keep working. */
        sans: ['"Inter"', 'ui-sans-serif', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
        graphik: ['"Inter"', 'ui-sans-serif', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
        monserrat: ['"Inter"', 'ui-sans-serif', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
    },
  },
  plugins: [plugin],
};