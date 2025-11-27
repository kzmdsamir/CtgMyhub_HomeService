import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'primary': '#007944', // Chattogram Verdant Green
        'secondary': '#0056B3', // Reliable Tech Blue
        'accent': '#FFB400', // Warm Harvest Gold
        'background': '#F4F6F8', // Light Gray
        'text-dark': '#212B36', // Dark Charcoal
        'background-dark': '#0B0F17',

        // Brand aliases
        'brand-primary': '#007944',
        'brand-secondary': '#0056B3',
        'brand-accent': '#FFB400',
        'brand-bg': '#F4F6F8',
        'brand-text': '#212B36',
        'brand-white': '#FFFFFF',
      },
    },
  },
  plugins: [],
}
export default config
