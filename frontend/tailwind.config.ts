import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        dnd: {
          gold: '#C9A84C',
          'gold-light': '#E8CC7A',
          'dark-red': '#8B1A1A',
          'blood-red': '#6B0000',
          parchment: '#F4E4C1',
          'parchment-dark': '#E8D5A3',
          'dark-bg': '#1A1208',
          'deep-blue': '#1A2744',
          stone: '#4A4438',
          'stone-light': '#6B6255',
          'magic-purple': '#6B2FA0',
          'nature-green': '#2D5016',
          'nature-light': '#4A7A26',
          'shadow': '#0D0A06',
        },
      },
      fontFamily: {
        cinzel: ['Cinzel', 'serif'],
        'cinzel-decorative': ['Cinzel Decorative', 'serif'],
        merriweather: ['Merriweather', 'serif'],
        inter: ['Inter', 'sans-serif'],
      },
      backgroundImage: {
        'parchment-texture': "url('/assets/ui/parchment-bg.png')",
        'dark-stone': "url('/assets/ui/dark-stone.png')",
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      },
      boxShadow: {
        'dnd': '0 4px 20px rgba(201, 168, 76, 0.3)',
        'dnd-lg': '0 8px 40px rgba(201, 168, 76, 0.4)',
        'inner-glow': 'inset 0 0 20px rgba(201, 168, 76, 0.1)',
      },
      animation: {
        'dice-roll': 'diceRoll 0.6s ease-out',
        'fade-in': 'fadeIn 0.3s ease-in',
        'glow-pulse': 'glowPulse 2s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        diceRoll: {
          '0%': { transform: 'rotate(0deg) scale(0.5)', opacity: '0' },
          '50%': { transform: 'rotate(180deg) scale(1.2)' },
          '100%': { transform: 'rotate(360deg) scale(1)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 10px rgba(201, 168, 76, 0.3)' },
          '50%': { boxShadow: '0 0 25px rgba(201, 168, 76, 0.7)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
    },
  },
  plugins: [],
}

export default config
