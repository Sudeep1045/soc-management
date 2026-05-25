/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        soc: {
          bg:          '#0a0d14',
          surface:     '#0f1420',
          panel:       '#141926',
          border:      '#1e2a3a',
          muted:       '#2a3547',
          text:        '#c8d8f0',
          subtle:      '#6b82a0',
          accent:      '#00d4ff',
          'accent-dim':'#0099cc',
          green:       '#00ff9d',
          yellow:      '#ffcc00',
          orange:      '#ff8800',
          red:         '#ff3366',
          purple:      '#a855f7',
        }
      },
      fontFamily: {
        mono:    ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
        display: ['"Syne"', 'sans-serif'],
        body:    ['"DM Sans"', 'sans-serif'],
      },
      boxShadow: {
        'glow-accent': '0 0 20px rgba(0, 212, 255, 0.15)',
        'glow-red':    '0 0 20px rgba(255, 51, 102, 0.2)',
        'glow-green':  '0 0 20px rgba(0, 255, 157, 0.15)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scan':       'scan 4s linear infinite',
        'fade-in':    'fadeIn 0.3s ease-out',
        'slide-in':   'slideIn 0.3s ease-out',
      },
      keyframes: {
        scan: {
          '0%':   { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideIn: {
          '0%':   { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        }
      }
    }
  },
  // tailwindcss@3.4.19 compatible — no extra plugins needed
  plugins: []
}
