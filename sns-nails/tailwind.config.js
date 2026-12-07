/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // SNS palette on a dark editorial base. Brand hexes: ivory #FAF6F2, nude #E6D3CA,
      // dusty pink #D3A3AC, rose brown #A77C69, espresso #49332C.
      colors: {
        base: '#F5E6E4',     // page background (soft blush)
        surface: '#F1DFD9',  // cards, panels (nude pink)
        ink: '#49332C',      // main text (espresso)
        accent: '#A9606F',   // deep dusty pink: buttons, script accents (AA contrast)
        rose: '#A77C69',     // labels / secondary accents (rose brown)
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
