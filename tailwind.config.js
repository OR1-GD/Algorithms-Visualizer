/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  safelist: [
    {
      pattern: /(bg|text|border)-(blue|green|red|yellow|purple|orange|slate|gray)-(100|200|300|400|500|600|700|800)/,
    },
  ],
  plugins: [],
}