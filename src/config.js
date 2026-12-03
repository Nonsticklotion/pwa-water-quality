// ตั้งค่าชีตอยู่ฝั่ง server (Cloudflare) — ดู functions/api/water.js
// ไฟล์นี้มีแค่ชื่อพารามิเตอร์และเกณฑ์มาตรฐานสำหรับแสดงผล

export const API_URL = '/api/water'
export const REFRESH_MIN = 5

// น้ำประปา (ถังน้ำใส) — min/max = เกณฑ์มาตรฐาน
export const PARAMS = [
  { key: 'tapTurb', label: 'ความขุ่น', unit: 'NTU', max: 4 },
  { key: 'tapPH', label: 'pH', unit: '', min: 6.5, max: 8.5 },
  { key: 'chlorine', label: 'คลอรีนอิสระคงเหลือ', unit: 'มก./ล.', min: 0.6, max: 2.5 },
]
