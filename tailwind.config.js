/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary:   '#F7931A',  // Bitcoin orange
        secondary: '#1A1A2E',  // Dark navy
        accent:    '#00D4AA',  // Teal / mint
        dark:      '#0D0D1A',  // Almost black navy
        surface:   '#1A1A2E',  // Card background
        border:    '#2A2A4A',  // Subtle border
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'hero-glow':
          'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(247,147,26,0.25) 0%, transparent 60%)',
      },
      boxShadow: {
        orange: '0 0 30px rgba(247,147,26,0.3)',
        teal:   '0 0 30px rgba(0,212,170,0.3)',
        glow:   '0 0 60px rgba(247,147,26,0.15)',
      },
      animation: {
        'fade-in':    'fadeIn 0.5s ease-in-out',
        'slide-up':   'slideUp 0.5s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
        'counter':    'counterPulse 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: 0 },
          '100%': { opacity: 1 },
        },
        slideUp: {
          '0%':   { opacity: 0, transform: 'translateY(20px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        counterPulse: {
          '0%':   { transform: 'scale(1.1)' },
          '100%': { transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
}
