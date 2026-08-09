/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        admin: {
          bg: '#F8FAFC',
          sidebar: '#0F172A',
          primary: '#4F46E5',
          accent: '#6366F1'
        }
      }
    },
  },
  plugins: [],
}
