/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['ui-sans-serif','system-ui','-apple-system','Segoe UI','Roboto','Helvetica Neue','Arial']
      },
      boxShadow: {
        glass: "0 10px 30px rgba(0,0,0,.12), inset 0 0 0 1px rgba(255,255,255,.08)"
      },
      backgroundImage: {
        'glass': "linear-gradient(135deg, rgba(255,255,255,0.06), rgba(255,255,255,0.02))"
      }
    },
  },
  plugins: [],
}
