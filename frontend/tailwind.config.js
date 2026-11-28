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
        background: '#F7F5F0',
        foreground: '#1F2933',
        'bg-primary': '#F7F5F0',
        'bg-secondary': '#EFEDE6',
        surface: '#FFFFFF',
        'surface-elevated': '#E8E5DD',
        'primary-green': '#1B5E20',
        'neon-green': '#2E7D32',
        'muted-green': '#5B7F3A',
        'text-primary': '#1F2933',
        'text-secondary': '#4B5563',
        'text-muted': '#6B7280',
        'surface-light': '#E8E5DD',

        // Legacy compatibility mappings
        midnight: {
          DEFAULT: '#F7F5F0',
          50: '#E8E5DD',
          100: '#FFFFFF',
          200: '#EFEDE6',
          card: '#FFFFFF',
          hover: '#E8E5DD',
        },
        purewhite: {
          DEFAULT: '#1F2933',
          muted: '#4B5563',
          subtle: '#6B7280',
        },
        lime: {
          DEFAULT: '#2E7D32',
          hover: '#1B5E20',
          light: 'rgba(46, 125, 50, 0.12)',
        },
        bisque: {
          DEFAULT: '#E8E5DD',
          hover: '#1F2933',
          light: 'rgba(232, 229, 221, 0.12)',
        },
        cyan: {
          DEFAULT: '#5B7F3A',
          hover: '#1B5E20',
          light: 'rgba(91, 127, 58, 0.15)',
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
        glow: '0 0 15px -3px rgba(46, 125, 50, 0.25)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
    },
  },
  plugins: [],
};
