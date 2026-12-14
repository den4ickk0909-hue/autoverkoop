import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base: './' keeps every asset path relative, so the same build works on
// Cloudflare Pages, Vercel, Netlify and GitHub Pages (also in a sub-folder).
export default defineConfig({
  plugins: [react()],
  base: './',
})
