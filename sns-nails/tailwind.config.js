/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      // SNS palette on a dark editorial base. Brand hexes: ivory #FAF6F2, nude #E6D3CA,
      // dusty pink #D3A3AC, rose brown #A77C69, espresso #49332C.
      colors: {
        base: '#EDD3D3',     // page background (deep blush)
        surface: '#F6E7E6',  // cards, panels (lighter blush, sits above the page)
        ink: '#49332C',      // main text (espresso)
        accent: '#8E3F53',   // deep rose: buttons, script accents (AA contrast)
        rose: '#8A5A55',     // labels / secondary accents (rose brown)
        nude: '#E6D3CA',
        espresso: '#49332C',
      },
      fontFamily: {
        sans: ['"Times New Roman"', 'Tinos', 'Times', 'serif'], // Tinos = free Times New Roman match for Android,
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'], // logo "SNS" only
        flourish: ['"Great Vibes"', 'cursive'],              // accent words (free, commercial-use)
      },
    },
  },
  plugins: [],
}
