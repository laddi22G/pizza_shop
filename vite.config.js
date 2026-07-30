import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react' // 🌟 FIXED: Changed from '@vitejs/react-react'

export default defineConfig({
  plugins: [react()],
  base: './' // Keeps asset paths relative for your Android build wrapper
})
