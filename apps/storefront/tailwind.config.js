/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          light: '#FAF8F5',  // Elegant cream/off-white background
          sand: '#EAE5DB',   // Soft beige/sand dividers and accent
          dark: '#1E293B',   // Deep slate for readable headers/text
          accent: '#1B4332', // Deep forest green or navy accent for CTAs
          gold: '#C5A880'    // Warm golden accent for stars and trust items
        }
      }
    },
  },
  plugins: [],
}
