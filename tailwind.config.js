/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        slate: {
          850: '#161f33',
        },
        lpu: {
          orange: '#F37021',
          orangeDark: '#EA580C',
        },
      },
    },
  },
  plugins: [],
};
