// แปลงแถวจาก Google Sheets เป็นข้อมูลที่หน้าเว็บใช้
// ลำดับคอลัมน์ C..E ในชีต (น้ำประปาถังน้ำใส)
export const KEYS = ['tapTurb', 'tapPH', 'chlorine']

const MONTHS = ['มค', 'กพ', 'มีค', 'เมย', 'พค', 'มิย', 'กค', 'สค', 'กย', 'ตค', 'พย', 'ธค']
const pad = (n) => String(n).padStart(2, '0')

// ปี 2 หลัก: 00–49 = ค.ศ. (26 → 2026), 50–99 = พ.ศ. (69 → 2569 → 2026)
function fullYear(y) {
  if (y < 50) return 2000 + y
  if (y < 100) return 2500 + y - 543
  if (y > 2400) return y - 543
  return y
}

// รับได้ทั้ง serial number ของ Sheets และข้อความ
// "27 พ.ย. 26" / "1 ธ.ค. 69" / "2/12/2569" / "2/12/26" → "2026-12-02"
export function parseThaiDate(s) {
  if (typeof s === 'number' && s > 20000 && s < 80000) {
    const d = new Date(Date.UTC(1899, 11, 30) + Math.floor(s) * 864e5)
    return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`
  }
  s = String(s ?? '').trim()
  let m = s.match(/^(\d{1,2})\s*([^\d\s/]+)\s*(\d{2,4})$/)
  let d, mo, y
  if (m) {
    d = +m[1]; mo = MONTHS.indexOf(m[2].replace(/\./g, '')); y = +m[3]
  } else if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/))) {
    d = +m[1]; mo = +m[2] - 1; y = +m[3]
  } else return null
  if (mo < 0 || mo > 11 || d < 1 || d > 31) return null
  return `${fullYear(y)}-${pad(mo + 1)}-${pad(d)}`
}

const toNum = (s) => {
  if (typeof s === 'number') return Number.isFinite(s) ? s : null
  const v = parseFloat(String(s ?? '').replace(/,/g, ''))
  return Number.isFinite(v) ? v : null
}

export function parseRows(values = []) {
  return values
    .map((r) => {
      const rec = { date: parseThaiDate(r[0]), station: String(r[1] ?? '').trim() }
      KEYS.forEach((k, i) => { rec[k] = toNum(r[i + 2]) })
      return rec
    })
    // ตัดแถวที่ยังไม่มีวันที่ / สถานี / ค่าใด ๆ
    .filter((r) => r.date && r.station && KEYS.some((k) => r[k] != null))
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
}
