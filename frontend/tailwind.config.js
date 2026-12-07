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
        cyber: {
          950: '#040711',
          900: '#070B14',
          850: '#0B1222',
          800: '#0F1A30',
          700: '#172554',
          600: '#1E3A8A',
          border: '#1E293B',
          card: '#0D1526',
          surface: '#131F38',
          accent: '#38BDF8',
          glow: '#06B6D4',
          danger: '#F43F5E',
          warning: '#F59E0B',
          success: '#10B981',
          purple: '#A855F7',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace']
      },
      boxShadow: {
        'cyber-cyan': '0 0 20px -5px rgba(56, 189, 248, 0.3)',
        'cyber-danger': '0 0 20px -5px rgba(244, 63, 94, 0.3)',
        'cyber-card': '0 10px 30px -10px rgba(0, 0, 0, 0.6)',
      }
    },
  },
  plugins: [],
}
