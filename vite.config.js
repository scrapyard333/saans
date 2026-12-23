import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // During local development, forward /api calls to the Vercel dev
      // server if you use `vercel dev`. If you just use `npm run dev`,
      // the /api functions won't run locally — see README for testing tips.
    }
  }
})
