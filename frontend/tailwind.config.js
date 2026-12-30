/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          forest: '#165b33',
          'forest-hover': '#114a29',
          'forest-light': '#1e6f43',
          sage: '#e8f4ec',
          'sage-border': '#d1ebd9',
          'sage-text': '#1e6b42',
        },
        ui: {
          dark: '#1c2b25',
          muted: '#5c7167',
          border: '#e5ece8',
          bg: '#f7faf8',
          card: '#ffffff',
          'alert-bg': '#fdf0ef',
          'alert-text': '#b91c1c',
          'warning-bg': '#fff4d6',
          'warning-text': '#b45309',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      borderRadius: {
        'xl': '12px',
        '2xl': '16px',
      }
    },
  },
  plugins: [],
}
