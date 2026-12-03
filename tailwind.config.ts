import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ivory: '#FDFCFB',
        blush: '#FAF5F2',
        champagne: '#F3E8E2',
        espresso: '#1F1A17',
        burgundy: {
          DEFAULT: '#9D2B48',
          dark: '#7D1E37',
          light: '#FDF2F4',
        },
        gold: {
          DEFAULT: '#C59B48',
          light: '#FBF6EC',
        },
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
