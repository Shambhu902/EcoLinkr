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
        background: '#111311',
        foreground: '#F4F6F1',
        'bg-primary': '#111311',
        'bg-secondary': '#191D19',
        surface: '#202620',
        'surface-elevated': '#292F29',
        'primary-green': '#A3FF12',
        'neon-green': '#39FF14',
        'muted-green': '#657D45',
        'text-primary': '#F4F6F1',
        'text-secondary': '#A2AAA0',
        'text-muted': '#737C73',
        'surface-light': '#E8EBE5',

        // Legacy compatibility mappings
        midnight: {
          DEFAULT: '#111311',
          50: '#292F29',
          100: '#202620',
          200: '#191D19',
          card: '#202620',
          hover: '#292F29',
        },
        purewhite: {
          DEFAULT: '#F4F6F1',
          muted: '#A2AAA0',
          subtle: '#737C73',
        },
        lime: {
          DEFAULT: '#39FF14',
          hover: '#A3FF12',
          light: 'rgba(57, 255, 20, 0.12)',
        },
        bisque: {
          DEFAULT: '#E8EBE5',
          hover: '#F4F6F1',
          light: 'rgba(232, 235, 229, 0.12)',
        },
        cyan: {
          DEFAULT: '#657D45',
          hover: '#A3FF12',
          light: 'rgba(101, 125, 69, 0.15)',
        },
      },
      borderRadius: {
        none: '0px',
        sm: '0px',
        DEFAULT: '0px',
        md: '0px',
        lg: '0px',
        xl: '0px',
        '2xl': '0px',
        '3xl': '0px',
        '4xl': '0px',
        full: '0px',
      },
      boxShadow: {
        subtle: 'none',
        glow: '0 0 15px -3px rgba(57, 255, 20, 0.25)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
    },
  },
  plugins: [],
};
