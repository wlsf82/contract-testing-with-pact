import { defineConfig } from 'vite'

// The API's address, unless VITE_API_URL says otherwise.
process.env.VITE_API_URL ??= 'http://localhost:4000'

export default defineConfig({
  server: {
    port: 5174,
    strictPort: true,
  },
})
