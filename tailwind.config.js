/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Playfair Display', 'Georgia', 'serif'],
        body: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        ink: {
          50:  '#f0f4ff',
          100: '#e0e9ff',
          200: '#c7d6fe',
          300: '#a5b8fc',
          400: '#8093f8',
          500: '#6070f0',
          600: '#4a52e3',
          700: '#3d42c8',
          800: '#3238a2',
          900: '#2d3381',
          950: '#1c1f4d',
        },
        sage: {
          50:  '#f2f9f4',
          100: '#e0f2e6',
          200: '#c2e5cf',
          300: '#93d0aa',
          400: '#5eb37f',
          500: '#3a9660',
          600: '#2a7a4b',
          700: '#23613d',
          800: '#1f4e32',
          900: '#1a402a',
        },
        amber: {
          50:  '#fffbeb',
          100: '#fef3c7',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
        },
        rose: {
          50:  '#fff1f2',
          100: '#ffe4e6',
          400: '#fb7185',
          500: '#f43f5e',
          600: '#e11d48',
        },
        surface: '#f8f7ff',
        card: '#ffffff',
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(60,66,200,0.08)',
        'card-hover': '0 4px 12px rgba(0,0,0,0.08), 0 8px 32px rgba(60,66,200,0.14)',
        glow: '0 0 20px rgba(96,112,240,0.3)',
      },
      borderRadius: {
        xl: '1rem',
        '2xl': '1.25rem',
        '3xl': '1.5rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease both',
        'slide-up': 'slideUp 0.4s ease both',
        'scale-in': 'scaleIn 0.3s ease both',
        'spin-slow': 'spin 3s linear infinite',
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(16px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        scaleIn: { from: { opacity: 0, transform: 'scale(0.95)' }, to: { opacity: 1, transform: 'scale(1)' } },
      },
    },
  },
  plugins: [],
}
