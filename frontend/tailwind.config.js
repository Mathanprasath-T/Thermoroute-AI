/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        dark: {
          950: '#070b14',
          900: '#0b1329',
          850: '#0f1b38',
          800: '#14234b',
          700: '#1e336a',
          600: '#2b478b',
          500: '#3e62b3'
        },
        thermal: {
          cold: '#06b6d4',      // Cyan
          safe: '#10b981',      // Emerald
          moderate: '#f59e0b',  // Amber
          high: '#f97316',      // Orange
          critical: '#ef4444',  // Rose / Red
          extreme: '#e11d48'    // Deep crimson
        },
        cyanGlow: {
          DEFAULT: '#06b6d4',
          subtle: 'rgba(6, 182, 212, 0.15)',
          border: 'rgba(6, 182, 212, 0.3)'
        }
      },
      fontFamily: {
        sans: ['Inter', 'Outfit', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      },
      boxShadow: {
        'glow-cyan': '0 0 25px -5px rgba(6, 182, 212, 0.35)',
        'glow-rose': '0 0 25px -5px rgba(239, 68, 68, 0.4)',
        'glow-emerald': '0 0 25px -5px rgba(16, 185, 129, 0.35)',
        'card-glass': '0 8px 32px 0 rgba(0, 0, 0, 0.4)'
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'radar-sweep': 'radarSweep 4s linear infinite',
      },
      keyframes: {
        radarSweep: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' }
        }
      }
    },
  },
  plugins: [],
}
