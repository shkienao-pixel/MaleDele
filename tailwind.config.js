/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
    './contexts/**/*.{js,jsx,ts,tsx}',
    './hooks/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // shadcn/ui 风格 CSS 变量映射（浅色主题）
        border:      'hsl(240 5.9% 90%)',
        input:       'hsl(240 5.9% 90%)',
        ring:        'hsl(240 10% 3.9%)',
        background:  'hsl(0 0% 100%)',
        foreground:  'hsl(240 10% 3.9%)',
        primary: {
          DEFAULT:    'hsl(240 5.9% 10%)',
          foreground: 'hsl(0 0% 98%)',
        },
        secondary: {
          DEFAULT:    'hsl(240 4.8% 95.9%)',
          foreground: 'hsl(240 5.9% 10%)',
        },
        destructive: {
          DEFAULT:    'hsl(0 72.2% 50.6%)',
          foreground: 'hsl(0 0% 98%)',
        },
        muted: {
          DEFAULT:    'hsl(240 4.8% 95.9%)',
          foreground: 'hsl(240 3.8% 46.1%)',
        },
        accent: {
          DEFAULT:    'hsl(240 4.8% 95.9%)',
          foreground: 'hsl(240 5.9% 10%)',
        },
        card: {
          DEFAULT:    'hsl(0 0% 100%)',
          foreground: 'hsl(240 10% 3.9%)',
        },
        // 品牌色保留
        brand:       '#FF3B30',
      },
      borderRadius: {
        lg: '0.5rem',
        md: 'calc(0.5rem - 2px)',
        sm: 'calc(0.5rem - 4px)',
      },
    },
  },
  plugins: [],
}
