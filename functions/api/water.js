// GET /api/water — อ่านข้อมูลจาก Google Sheets ผ่าน Service Account แล้วส่งเป็น JSON
//
// ตัวแปรที่ต้องตั้งใน Cloudflare (Settings → Variables and Secrets) หรือใน .dev.vars ตอนรันในเครื่อง
//   GOOGLE_SA_KEY  (secret)  เนื้อหาไฟล์ key JSON ของ Service Account ทั้งไฟล์
//   SHEET_ID       (secret)  ID ของชีต
//   SHEET_RANGE    (ไม่บังคับ) ค่าเริ่มต้น "A3:E" = แท็บแรก ข้ามหัวตาราง 2 แถว
//                            (A วันที่ · B สถานี · C ความขุ่น · D pH · E คลอรีน)
//                            ถ้าจะระบุแท็บ เช่น "ชีต1!A3:E"
//   METALS_RANGE   (ไม่บังคับ) ค่าเริ่มต้น "'ผลตรวจวัดโลหะหนัก'!A1:Z40"
import { parseRows } from '../_lib/parse.js'
import { parseMetals } from '../_lib/metals.js'

const CACHE_SEC = 300 // แคช 5 นาที — เรียก Google ไม่เกิน ~12 ครั้ง/ชม. ไม่ว่าคนเข้าเว็บกี่คน

let tokenCache = null // { token, exp } เก็บไว้ใน isolate เดียวกันเพื่อลดการขอ token ซ้ำ
let memCache = null   // { body, at } แคชสำรองกรณี Cache API ใช้ไม่ได้

export async function onRequestGet({ request, env, waitUntil }) {
  // 1) แคชในหน่วยความจำ
  if (memCache && Date.now() - memCache.at < CACHE_SEC * 1000) return json(memCache.body)

  // 2) แคชของ Cloudflare (ทำงานเต็มที่เมื่อใช้โดเมนของตัวเอง)
  const cacheKey = new Request(new URL('/api/water', request.url).toString())
  const cache = typeof caches !== 'undefined' ? caches.default : null
  try {
    const hit = cache && (await cache.match(cacheKey))
    if (hit) return hit
  } catch {}

  // 3) ดึงจาก Google
  try {
    if (!env.GOOGLE_SA_KEY || !env.SHEET_ID) throw new Error('ยังไม่ได้ตั้งค่า GOOGLE_SA_KEY หรือ SHEET_ID')
    const token = await getAccessToken(env.GOOGLE_SA_KEY)
    // render: FORMATTED_VALUE = ข้อความตามที่เห็นในชีต
    //         UNFORMATTED_VALUE = ตัวเลข/วันที่เป็นค่าจริง (กันปัญหารูปแบบวันที่)
    const get = async (range, render = 'FORMATTED_VALUE') => {
      const r = await fetch(
        `https://sheets.googleapis.com/v4/spreadsheets/${env.SHEET_ID}/values/${encodeURIComponent(range)}?valueRenderOption=${render}&dateTimeRenderOption=SERIAL_NUMBER`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      if (!r.ok) throw new Error(`Sheets API ${r.status}: ${(await r.text()).slice(0, 200)}`)
      return (await r.json()).values || []
    }

    // ดึง 2 แท็บพร้อมกัน — ถ้าแท็บโลหะหนักไม่มี/ผิด ข้อมูลรายวันยังแสดงได้
    const [daily, metals] = await Promise.all([
      get(env.SHEET_RANGE || 'A3:E', 'UNFORMATTED_VALUE'),
      get(env.METALS_RANGE || "'ผลตรวจวัดโลหะหนัก'!A1:Z40").then(parseMetals).catch((e) => {
        console.error('metals:', e.message)
        return null
      }),
    ])

    const body = { updatedAt: new Date().toISOString(), rows: parseRows(daily), metals }
    memCache = { body, at: Date.now() }
    const res = json(body)
    if (cache) waitUntil(cache.put(cacheKey, res.clone()).catch(() => {}))
    return res
  } catch (e) {
    console.error(e)
    // ถ้า Google มีปัญหา แต่ยังมีข้อมูลเก่า ให้ส่งข้อมูลเก่าไปก่อน
    if (memCache) return json({ ...memCache.body, stale: true })
    return json({ error: e.message }, 502, 0)
  }
}

function json(body, status = 200, maxAge = CACHE_SEC) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': maxAge ? `public, max-age=${maxAge}` : 'no-store',
    },
  })
}

// ===== ขอ access token จาก Google ด้วย JWT (RS256) ผ่าน WebCrypto =====
async function getAccessToken(keyJson) {
  const now = Math.floor(Date.now() / 1000)
  if (tokenCache && tokenCache.exp - 60 > now) return tokenCache.token

  const sa = JSON.parse(keyJson)
  const enc = (obj) => b64url(new TextEncoder().encode(JSON.stringify(obj)))
  const unsigned =
    enc({ alg: 'RS256', typ: 'JWT' }) + '.' +
    enc({
      iss: sa.client_email,
      scope: 'https://www.googleapis.com/auth/spreadsheets.readonly',
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    })

  const pem = sa.private_key.replace(/-----[^-]+-----/g, '').replace(/\s+/g, '')
  const der = Uint8Array.from(atob(pem), (c) => c.charCodeAt(0))
  const key = await crypto.subtle.importKey(
    'pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']
  )
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(unsigned))

  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${unsigned}.${b64url(new Uint8Array(sig))}`,
    }),
  })
  if (!r.ok) throw new Error(`Google token ${r.status}: ${(await r.text()).slice(0, 200)}`)
  const { access_token, expires_in } = await r.json()
  tokenCache = { token: access_token, exp: now + expires_in }
  return access_token
}

function b64url(bytes) {
  let s = ''
  for (const b of bytes) s += String.fromCharCode(b)
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
