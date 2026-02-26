import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'


// https://vite.dev/config/
export default defineConfig({
  plugins: [react(),
    tailwindcss(),
  ],
  // when running the development server we want any request to `/api`
  // to be forwarded to the backend so the browser thinks it's hitting
  // the same origin.  Create‑react‑app used `proxy` in package.json but
  // Vite ignores that field, so we need an explicit proxy here.
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
        secure: false,
      },
    },
    // you can also force the dev server to run on 3000 if you prefer to
    // keep the value in `.env` as `http://localhost:3000`:
    // port: 3000,
  },
})
