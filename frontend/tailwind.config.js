/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // ONEE Official Brand Colors
        primary: {
          DEFAULT: '#abc918', // ONEE Green
          50: '#f7fce8',
          100: '#eef9c8',
          200: '#ddf397',
          300: '#c5e85c',
          400: '#abc918',
          500: '#8fb00d',
          600: '#6f8a09',
          700: '#54690b',
          800: '#45530f',
          900: '#3a4612',
          foreground: '#000000',
        },
        secondary: {
          DEFAULT: '#219bd7', // ONEE Blue
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#b9e6fe',
          300: '#7cd3fc',
          400: '#36bdf8',
          500: '#219bd7',
          600: '#0c7bb8',
          700: '#0c6395',
          800: '#10537b',
          900: '#134566',
          foreground: '#ffffff',
        },
        accent: {
          DEFAULT: '#d6101e', // ONEE Red
          50: '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          300: '#fca5a5',
          400: '#f87171',
          500: '#d6101e',
          600: '#b91c1c',
          700: '#991b1b',
          800: '#7f1d1d',
          900: '#651616',
          foreground: '#ffffff',
        },
        success: {
          DEFAULT: '#22c55e',
          50: '#f0fdf4',
          100: '#dcfce7',
          500: '#22c55e',
          600: '#16a34a',
          foreground: '#ffffff',
        },
        destructive: {
          DEFAULT: '#d6101e',
          50: '#fef2f2',
          500: '#d6101e',
          600: '#b91c1c',
          foreground: '#ffffff',
        },
        // Semantic colors
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        border: 'hsl(var(--border))',
      },
      fontFamily: {
        sans: ['Geist', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['Geist Mono', 'monospace'],
      },
      borderRadius: {
        button: '9999px',
      },
      boxShadow: {
        databox: '0 4px 14px 0 rgba(0, 0, 0, 0.1)',
        card: '0 2px 8px 0 rgba(0, 0, 0, 0.08)',
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, hsl(201, 97%, 46%) 0%, hsl(276, 100%, 44%) 100%)',
        'gradient-secondary': 'linear-gradient(135deg, hsl(158, 100%, 41%) 0%, hsl(201, 97%, 46%) 100%)',
      },
    },
  },
  plugins: [],
};
