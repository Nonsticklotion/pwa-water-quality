// Cloudflare Worker: เสิร์ฟหน้าเว็บจาก dist/ และ API ที่ /api/water
// โค้ดดึง Google Sheets อยู่ที่ functions/api/water.js (ใช้ร่วมกัน)
import { onRequestGet } from '../functions/api/water.js'

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)

    if (url.pathname === '/api/water') {
      if (request.method !== 'GET') return new Response('Method Not Allowed', { status: 405 })
      return onRequestGet({ request, env, waitUntil: (p) => ctx.waitUntil(p) })
    }

    // ไฟล์หน้าเว็บ (index.html, css, js)
    return env.ASSETS.fetch(request)
  },
}
