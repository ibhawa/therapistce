/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        coral: {
          50: '#fff1f0',
          100: '#ffe1de',
          200: '#ffc8c2',
          300: '#ffa296',
          400: '#ff7160',
          500: '#fc4a36',
          600: '#ea2f1c',
          700: '#c42314',
          800: '#a22015',
          900: '#861f17',
        },
        violet: {
          50: '#f4f2ff',
          100: '#ebe6ff',
          200: '#d9d0ff',
          300: '#bda9ff',
          400: '#9c78ff',
          500: '#8148ff',
          600: '#7027fa',
          700: '#611cdd',
          800: '#4f19b3',
          900: '#421a8f',
        },
        ink: '#1a1523',
        cloud: '#faf9fc',
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 8px 30px -8px rgba(129, 72, 255, 0.25)',
        pop: '0 12px 40px -10px rgba(252, 74, 54, 0.35)',
      },
      borderRadius: {
        xl2: '1.5rem',
        xl3: '2rem',
      },
      animation: {
        'pop-in': 'popIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
        'fade-in': 'fadeIn 0.25s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        popIn: {
          '0%': { transform: 'scale(0.7)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
