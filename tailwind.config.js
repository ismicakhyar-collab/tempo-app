/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        tempo: {
          navy: '#0B1D3A',
          'navy-light': '#132B52',
          'navy-muted': '#1E3A66',
          electric: '#1D63FF',
          'electric-hover': '#1550D6',
          teal: '#00BFA6',
          surface: '#F5F7FA',
          'surface-dark': '#071124',
          'card-dark': '#0F1F3D',
          positive: '#10B981',
          negative: '#EF4444',
          warning: '#F59E0B',
        },
      },
      boxShadow: {
        card: '0 2px 12px -2px rgba(11, 29, 58, 0.06), 0 1px 4px -1px rgba(11, 29, 58, 0.04)',
        'card-hover': '0 8px 24px -4px rgba(11, 29, 58, 0.1), 0 2px 8px -2px rgba(11, 29, 58, 0.05)',
        modal: '0 20px 50px -12px rgba(11, 29, 58, 0.25)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95) translateY(8px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 0.2s ease-out',
        scaleIn: 'scaleIn 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        slideUp: 'slideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
};
