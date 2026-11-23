import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // The demo data is served in the browser (src/mock/demoBackend.ts). The HTTP
  // mock backend in mock-server/plugin.ts is not in use; to try it, add
  // mockBackend() here and set VITE_API_URL=/api.
  plugins: [vue()],
})
