/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FFFDF7',
          100: '#FFF6E5',
          200: '#F7E8CE',
          300: '#EED7B2',
        },
        espresso: {
          DEFAULT: '#2C1E16',
          soft: '#4A3222',
          muted: '#7A5C48',
        },
        crimson: {
          DEFAULT: '#C84B31',
          berry: '#D9534F',
          deep: '#9E3223',
        },
        pine: {
          DEFAULT: '#2D5A27',
          deep: '#1E3F1B',
          sage: '#7A9E65',
          mint: '#B7E4C7',
        },
        fairy: {
          gold: '#FFD166',
          amber: '#FFAE42',
        },
        partner: {
          self: '#B7E4C7',
          love: '#FFB5C2',
          gold: '#FFE599',
          sky: '#BEE3F8',
        },
      },
      fontFamily: {
        thai: ['"Mali"', '"Itim"', 'cursive', 'sans-serif'],
        hand: ['"Itim"', '"Mali"', 'cursive', 'sans-serif'],
        title: ['"Fredoka"', '"Patrick Hand"', '"Mali"', 'cursive', 'sans-serif'],
      },
      boxShadow: {
        sketch: '2px 3px 0px #2C1E16',
        'sketch-sm': '1.5px 2px 0px #2C1E16',
        'sketch-lg': '3px 5px 0px #2C1E16',
        'sketch-pressed': '0.5px 1px 0px #2C1E16',
      },
    },
  },
  plugins: [],
};
