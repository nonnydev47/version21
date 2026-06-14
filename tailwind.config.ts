import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    screens: {
      'xs': '425px',
      500: '500px',
      sm: '640px',
      700: '700px',
      md: '768px',
      850: '850px',
      lg: '1024px',
      xl: '1280px',
    },
    extend: {
      fontFamily: {
        inter: ['var(--font-inter)', 'sans-serif'],
        instrument: ['var(--font-instrument)', 'sans-serif'],
        space: ['var(--font-space)', 'sans-serif'],
      },
      colors: {
        'ourWhite': '#F5F5F4',
      },
      keyframes: {
        loadingBar: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
        shine: {
          '0%': { backgroundPosition: '200% 0' },
          '25%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '-200% 0' },
        },
        gradientFlow: {
          '0%': { 'background-position': '0% 50%' },
          '50%': { 'background-position': '100% 50%' },
          '100%': { 'background-position': '0% 50%' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '10%, 30%, 50%, 70%, 90%': { transform: 'translateX(-5px)' },
          '20%, 40%, 60%, 80%': { transform: 'translateX(5px)' },
        },
      },
      animation: {
        "shine": 'shine 3s ease-out infinite',
        'gradient-flow':
          'gradientFlow 10s ease 0s infinite normal none running',
        "shake": 'shake 0.8s ease-in-out infinite',
        "loading-bar": "loadingBar 1.2s ease-in-out infinite",
      },
    },
  },
  plugins: [require('tailwind-scrollbar')],
};

export default config;
