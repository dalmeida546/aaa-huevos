import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: process.env.GITHUB_PAGES ? '/aaa-huevos/' : '/',
  server: { port: 5173, strictPort: true },
})
