import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base, so the build works on GitHub Pages, Vercel, Netlify or your own domain.
export default defineConfig({ base: './', plugins: [react()] })
