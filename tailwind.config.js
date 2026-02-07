/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        sophie: {
          bg: '#0e1114',
          panel: '#121821',
          pink: '#ff3bbf',
          cyan: '#17e7ff',
          lime: '#c8ff42',
          ink: '#d5e0ea',
          muted: '#8fa1b5',
        },
      },
      boxShadow: {
        neon: '0 0 0 1px rgba(255,255,255,0.1), 0 0 22px rgba(23,231,255,0.23)',
      },
      fontFamily: {
        display: ['"Space Grotesk"', '"Sora"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      backgroundImage: {
        grid: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.08) 1px, transparent 0)',
      },
      backgroundSize: {
        grid: '24px 24px',
      },
      keyframes: {
        pulseStep: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.05)' },
        },
      },
      animation: {
        pulseStep: 'pulseStep 260ms ease-out',
      },
    },
  },
  plugins: [],
};
