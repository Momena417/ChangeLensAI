/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Sora', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        body: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: {
          50: '#f0f4fa',
          100: '#dbe5f3',
          200: '#bccfe8',
          300: '#90aed6',
          400: '#5e84be',
          500: '#3d65a5',
          600: '#2e4f8a',
          700: '#264070',
          800: '#22375c',
          900: '#0d1b33',
          950: '#081226',
        },
        electric: {
          50: '#eef6ff',
          100: '#d9ebff',
          200: '#bcdeff',
          300: '#8ecaff',
          400: '#59adff',
          500: '#338cff',
          600: '#1b6cf5',
          700: '#1455e1',
          800: '#1846b6',
          900: '#1a3e8f',
        },
        violet2: {
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(13,27,51,0.06), 0 8px 24px -8px rgba(13,27,51,0.12)',
        lift: '0 4px 8px rgba(13,27,51,0.08), 0 20px 40px -12px rgba(13,27,51,0.18)',
      },
      animation: {
        'fade-up': 'fadeUp 0.5s ease-out both',
        shimmer: 'shimmer 2s linear infinite',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
    },
  },
  plugins: [],
};
