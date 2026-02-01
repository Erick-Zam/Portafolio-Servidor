/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: '#16a34a', // Green-600 pattern from your web
        background: '#09090b', // Zinc-950 (Dark mode default)
        card: '#18181b', // Zinc-900
        text: '#f4f4f5', // Zinc-100
        muted: '#a1a1aa', // Zinc-400
      }
    },
  },
  plugins: [],
}

