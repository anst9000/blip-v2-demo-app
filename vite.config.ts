import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // No backend needed: the demo data is served in the browser
  // (src/mock/demoBackend.ts) unless VITE_API_URL is set.
  plugins: [vue()],
})
