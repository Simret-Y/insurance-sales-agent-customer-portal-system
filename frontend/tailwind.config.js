/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9fb',
          100: '#d9f1f6',
          200: '#b8e5ef',
          300: '#87d2e3',
          400: '#4cb6d1',
          500: '#00a2c7', // Brand Cyan (Vibrant)
          600: '#0088aa',
          700: '#006f8c',
          800: '#005971',
          900: '#004b5f',
          950: '#002d3a',
        },
        accent: {
          50: '#fffbea',
          100: '#fff1c5',
          200: '#ffe38a',
          300: '#ffcf4d',
          400: '#ffbf24',
          500: '#fdc010', // Brand Yellow (Vibrant Sun)
          600: '#e4a50b',
          700: '#bd8109',
          800: '#966406',
          900: '#7a5005',
          950: '#482d02',
        },
        secondary: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
          950: '#020617',
        },
        status: {
          success: '#10b981',
          error: '#f43f5e',
          warning: '#f59e0b',
          info: '#3b82f6',
        },
        glass: {
          light: 'rgba(255, 255, 255, 0.7)',
          dark: 'rgba(15, 23, 42, 0.7)',
        }
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        display: ['"Outfit"', 'sans-serif'],
        serif: ['"Playfair Display"', 'serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-premium': 'linear-gradient(135deg, var(--tw-colors-primary-900) 0%, var(--tw-colors-primary-700) 50%, var(--tw-colors-accent-800) 100%)',
        'gradient-glass': 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 100%)',
      },
      boxShadow: {
        'premium': '0 4px 30px -2px rgba(0, 0, 0, 0.1), 0 2px 20px -2px rgba(0, 0, 0, 0.05)',
        'premium-hover': '0 20px 50px -4px rgba(99, 102, 241, 0.2), 0 10px 30px -4px rgba(20, 184, 166, 0.15)',
        'neon': '0 0 15px rgba(45, 212, 191, 0.5), 0 0 30px rgba(45, 212, 191, 0.3)',
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.5rem',
        '3xl': '2.5rem',
        '4xl': '3rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out forwards',
        'slide-up': 'slideUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'spin-slow': 'spin 8s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(40px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-15px)' },
        }
      }
    },
  },
  plugins: [],
}
