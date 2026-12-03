import { useCallback, useEffect, useState } from 'react'
import { API_URL, REFRESH_MIN } from './config'

// ข้อมูลมาจาก /api/water (Cloudflare Function) — เบราว์เซอร์ไม่เห็น Sheet ID หรือ key
export function useWaterData() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [updatedAt, setUpdatedAt] = useState(null)
  const [metals, setMetals] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(API_URL)
      const data = await res.json().catch(() => ({}))
      if (!res.ok || data.error) throw new Error(data.error || `HTTP ${res.status}`)
      setRows(data.rows.map((r) => ({ ...r, d: new Date(`${r.date}T00:00:00`) })))
      setMetals(data.metals || null)
      setUpdatedAt(new Date(data.updatedAt))
      setError(data.stale ? 'เชื่อมต่อ Google ไม่ได้ กำลังแสดงข้อมูลล่าสุดที่มี' : null)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
    const id = setInterval(load, REFRESH_MIN * 60 * 1000)
    return () => clearInterval(id)
  }, [load])

  return { rows, metals, loading, error, updatedAt, reload: load }
}
