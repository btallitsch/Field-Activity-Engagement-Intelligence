/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: {
          base: '#07090e',
          surface: '#0d1117',
          elevated: '#161b22',
          overlay: '#1c2230',
        },
        edge: {
          DEFAULT: '#21262d',
          subtle: '#161b22',
          strong: '#30363d',
        },
        signal: {
          DEFAULT: '#00c8e8',
          dim: '#003a45',
          glow: '#00e5ff',
        },
        amber: {
          DEFAULT: '#ff9500',
          dim: '#3d2300',
        },
        emerald: {
          DEFAULT: '#3fb950',
          dim: '#112a17',
        },
        rose: {
          DEFAULT: '#f85149',
          dim: '#3a1012',
        },
        gold: {
          DEFAULT: '#e3b341',
          dim: '#3a2d00',
        },
        ink: {
          primary: '#e6edf3',
          secondary: '#8b949e',
          muted: '#484f58',
          ghost: '#21262d',
        },
      },
      fontFamily: {
        display: ['"Barlow Condensed"', 'sans-serif'],
        body: ['Barlow', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'glow-pulse': 'glowPulse 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 4px rgba(0,200,232,0.3)' },
          '50%': { boxShadow: '0 0 12px rgba(0,200,232,0.7)' },
        },
      },
    },
  },
  plugins: [],
}
