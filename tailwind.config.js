/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0d0f12',
        card: '#161a21',
        surface: '#1e2430',
        gold: '#e8a020',
        'gold-dim': '#b87d18',
        'text-primary': '#f0f2f5',
        'text-secondary': '#8892a4',
        border: 'rgba(255,255,255,0.07)',
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
      borderRadius: {
        card: '12px',
      },
      maxWidth: {
        mobile: '480px',
      },
    },
  },
  plugins: [],
};
