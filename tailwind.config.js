/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class', // Importante: Activamos el modo oscuro por clase
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#121212', // Fondo principal
          panel: '#1a1a1a', // Paneles laterales
          'user-bubble': '#333333', // Burbuja de chat usuario
          accent: '#40E0D0', // Turquesa Eikon (Cyan brillante)
          'primary-action': '#6A3E9D', // Morado Botón
          'action-text': '#F39C12', // Naranja Atómico
          'text-secondary': '#AAAAAA', // Gris texto
          'dark-text': '#121212', // Texto sobre fondos claros
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'tooltip-fade-in': 'tooltip-fade-in 0.2s ease-out forwards',
        'bounce-slow': 'bounce 3s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'tooltip-fade-in': {
          '0%': { opacity: '0', transform: 'translateX(-5px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
    },
  },
  plugins: [],
};
