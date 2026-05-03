/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"DM Mono"', 'monospace'],
        display: ['"Playfair Display"', 'serif'],
      },
      colors: {
        navy: {
          DEFAULT: '#0a1628',
          mid: '#0f2040',
          light: '#162d55',
        },
        teal: {
          DEFAULT: '#0ea5b0',
          light: '#14c8d4',
          soft: 'rgba(14,165,176,0.08)',
        },
        mint: '#10d9a0',
        sky: '#38bdf8',
      },
      animation: {
        'fade-up': 'fadeUp 0.4s ease both',
        'fade-in': 'fadeIn 0.3s ease both',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
        'wave': 'wave 1.2s ease-in-out infinite',
        'spin-slow': 'spin 2s linear infinite',
        'float': 'float 4s ease-in-out infinite',
        'glow': 'glow 3s ease-in-out infinite',
      },
      keyframes: {
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(14px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        pulseSoft: {
          '0%,100%': { opacity: '1' },
          '50%': { opacity: '0.35' },
        },
        wave: {
          '0%,100%': { transform: 'scaleY(0.35)' },
          '50%': { transform: 'scaleY(1)' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        glow: {
          '0%,100%': { boxShadow: '0 0 20px rgba(14,165,176,0.25)' },
          '50%': { boxShadow: '0 0 48px rgba(14,165,176,0.6)' },
        },
      },
      boxShadow: {
        card: '0 2px 12px rgba(0,0,0,0.04)',
        'card-hover': '0 8px 28px rgba(14,165,176,0.12)',
        'teal-glow': '0 4px 20px rgba(14,165,176,0.4)',
      },
    },
  },
  plugins: [],
}
