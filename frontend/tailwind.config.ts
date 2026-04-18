import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: 'hsl(var(--card))',
        'card-foreground': 'hsl(var(--card-foreground))',
        popover: 'hsl(var(--popover))',
        'popover-foreground': 'hsl(var(--popover-foreground))',
        primary: 'hsl(var(--primary))',
        'primary-foreground': 'hsl(var(--primary-foreground))',
        secondary: 'hsl(var(--secondary))',
        'secondary-foreground': 'hsl(var(--secondary-foreground))',
        muted: 'hsl(var(--muted))',
        'muted-foreground': 'hsl(var(--muted-foreground))',
        accent: 'hsl(var(--accent))',
        'accent-foreground': 'hsl(var(--accent-foreground))',
        destructive: 'hsl(var(--destructive))',
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        eco: {
          forest: '#2D6A4F',
          mint: '#52B788',
          cream: '#F8F4E8',
          charcoal: '#101712',
          black: '#08110B',
          glow: '#9EF0C3',
          red: '#E63946',
        },
      },
      fontFamily: {
        display: ['var(--font-sora)'],
        body: ['var(--font-dm-sans)'],
      },
      boxShadow: {
        glass: '0 20px 80px rgba(10, 18, 12, 0.35)',
      },
      backgroundImage: {
        aurora: 'radial-gradient(circle at top, rgba(82,183,136,0.28), transparent 40%), linear-gradient(135deg, rgba(45,106,79,0.95), rgba(8,17,11,0.98))',
        mesh: 'radial-gradient(circle at 20% 20%, rgba(82,183,136,0.35), transparent 22%), radial-gradient(circle at 80% 0%, rgba(158,240,195,0.18), transparent 25%), linear-gradient(180deg, rgba(8,17,11,0.98), rgba(16,23,18,0.94))',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;

