/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        midnight: {
          DEFAULT: '#0B0B0C',
          50: '#1a1a1c',
          100: '#141416',
          200: '#0F0F10',
          card: '#121214',
          hover: '#19191C',
        },
        purewhite: {
          DEFAULT: '#FFFFFF',
          muted: '#E5E5E5',
          subtle: '#A1A1AA',
        },
        lime: {
          DEFAULT: '#C6F432',
          hover: '#B5E622',
          light: 'rgba(198, 244, 50, 0.12)',
        },
        bisque: {
          DEFAULT: '#F5E6CC',
          hover: '#EBD8B8',
          light: 'rgba(245, 230, 204, 0.12)',
        },
        cyan: {
          DEFAULT: '#006B70',
          hover: '#00595D',
          light: 'rgba(0, 107, 112, 0.15)',
        },
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        subtle: '0 4px 20px -2px rgba(0, 0, 0, 0.25)',
        glow: '0 0 25px -5px rgba(198, 244, 50, 0.15)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
