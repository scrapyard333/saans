/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0B2027',
        teal: {
          DEFAULT: '#0F766E',
          dark: '#0B5A54',
          light: '#E6F3F1',
        },
        sand: '#FAF9F6',
        amber: {
          DEFAULT: '#F59E0B',
          light: '#FEF3DD',
        },
        danger: {
          DEFAULT: '#DC2626',
          light: '#FDECEC',
        },
        sage: '#A7D7C5',
      },
      fontFamily: {
        display: ['Sora', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      keyframes: {
        breathe: {
          '0%, 100%': { transform: 'scaleY(1)' },
          '50%': { transform: 'scaleY(1.4)' },
        },
        fadeUp: {
          '0%': { opacity: 0, transform: 'translateY(8px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
      },
      animation: {
        breathe: 'breathe 2.6s ease-in-out infinite',
        fadeUp: 'fadeUp 0.4s ease-out both',
      },
    },
  },
  plugins: [],
}
