import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        spartan: ['"League Spartan"', 'sans-serif'],
      },
      fontSize: {
        'xxs': '7px',
      },
    },
  },
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // All /api requests from localhost are forwarded to the backend.
      // The browser sees it as same-origin (localhost:5173/api/...),
      // so httpOnly cookies (SameSite=Lax or Strict) are sent correctly.
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})

