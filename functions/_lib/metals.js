// แปลงแท็บ "ผลตรวจวัดโลหะหนัก"
// โครงสร้างที่รองรับ:
//   แถว 2      : A=รายการ B=หน่วย C=มาตรฐาน D,E,F...=คอลัมน์ผลตรวจของแต่ละสถานี
//                (หัวคอลัมน์มีคำว่า "สถานีผลิตน้ำ<ชื่อ>")
//   แถว 3..    : รายการโลหะ จนถึงแถวว่าง
//   แถวถัดไป   : หมายเหตุ เช่น ห้องปฏิบัติการ วันที่เก็บตัวอย่าง

const numIn = (s) => {
  const m = String(s ?? '').replace(/,/g, '').match(/-?\d+(\.\d+)?/)
  return m ? parseFloat(m[0]) : null
}

// "ไม่เกิน 0.05" → {max:0.05} · "0.6 - 2.5" → {min,max} · "ไม่น้อยกว่า 1" → {min}
export function parseStd(s) {
  const t = String(s ?? '').trim()
  const range = t.replace(/,/g, '').match(/(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)/)
  if (range) return { min: +range[1], max: +range[2] }
  if (/ไม่น้อยกว่า|≥|>=/.test(t)) return { min: numIn(t) }
  const v = numIn(t)
  return v == null ? {} : { max: v }
}

// "0.0013" → {v:0.0013} · "<0.0005" → {v:0.0005, lt:true} · "ND" → {nd:true}
export function parseVal(s) {
  const t = String(s ?? '').trim()
  if (!t) return null
  if (/^(nd|n\.d\.|ไม่พบ)$/i.test(t)) return { text: t, nd: true }
  const v = numIn(t)
  if (v == null) return { text: t }
  return { text: t, v, lt: /^[<≤]/.test(t) }
}

export function parseMetals(values = []) {
  if (!values.length) return null
  const title = String(values[0]?.[0] ?? '').trim()

  // หาแถวหัวตาราง (แถวที่ช่อง A คือ "รายการ")
  let h = values.findIndex((r) => String(r?.[0] ?? '').trim() === 'รายการ')
  if (h < 0) h = 1
  const head = values[h] || []

  const stations = []
  for (let c = 3; c < head.length; c++) {
    const label = String(head[c] ?? '').trim()
    if (!label) continue
    const m = label.match(/สถานี(?:ผลิตน้ำ)?\s*([^\n]+)/)
    stations.push({ col: c, name: (m ? m[1] : label).trim() })
  }

  const items = []
  let i = h + 1
  for (; i < values.length; i++) {
    const r = values[i] || []
    const name = String(r[0] ?? '').trim()
    if (!name) break
    const sym = (name.match(/\(([^)]+)\)/) || [])[1] || ''
    const results = {}
    stations.forEach((s) => { results[s.name] = parseVal(r[s.col]) })
    items.push({
      name: name.replace(/\s*\([^)]*\)\s*/, '').trim(),
      symbol: sym,
      unit: String(r[1] ?? '').trim(),
      stdText: String(r[2] ?? '').trim(),
      ...parseStd(r[2]),
      results,
    })
  }

  // หมายเหตุใต้ตาราง
  const notes = values.slice(i).map((r) => (r || []).filter(Boolean).join(' ').trim()).filter(Boolean)
  const sampled = notes.find((n) => /เก็บตัวอย่าง/.test(n)) || ''
  const lab = notes.find((n) => /ตรวจสอบโดย|ห้องปฏิบัติการ/.test(n)) || ''

  return { title, stations: stations.map((s) => s.name), items, sampled, lab, notes }
}
