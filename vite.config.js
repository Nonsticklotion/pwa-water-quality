import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    // ตอนพัฒนา: ส่ง /api ไปที่ wrangler (npm run dev:api) ซึ่งรัน functions/
    proxy: { '/api': 'http://localhost:8788' },
  },
})
