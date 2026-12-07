/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // SNS palette on a dark editorial base. Brand hexes: ivory #FAF6F2, nude #E6D3CA,
      // dusty pink #D3A3AC, rose brown #A77C69, espresso #49332C.
      colors: {
        base: '#130E0C',     // page background (deep espresso-black)
        surface: '#211814',  // cards, panels
        ink: '#FAF6F2',      // main text (ivory)
        accent: '#D3A3AC',   // dusty pink: buttons, highlights
        rose: '#C9A08F',     // labels / secondary accents (lifted rose brown for contrast)
        nude: '#E6D3CA',
        espresso: '#49332C',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'], // logo "SNS" only
        flourish: ['"Great Vibes"', 'cursive'],              // accent words (free, commercial-use)
      },
    },
  },
  plugins: [],
}
