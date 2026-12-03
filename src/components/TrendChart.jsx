import { useEffect, useRef, useState } from 'react'
import { fmt, isBad, dShort } from '../utils'

// กราฟเส้น SVG — เส้นประแสดงเกณฑ์ ค่าที่เกินเกณฑ์เป็นจุดแดง
export default function TrendChart({ rows, param }) {
  const box = useRef(null)
  const [w, setW] = useState(0)
  const H = 260

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    ro.observe(box.current)
    return () => ro.disconnect()
  }, [])

  const pts = rows.filter((r) => r[param.key] != null)
  const m = { l: 40, r: 12, t: 14, b: 26 }
  const iw = w - m.l - m.r, ih = H - m.t - m.b
  let g = null

  if (w > 0 && pts.length) {
    const vals = pts.map((r) => r[param.key]).concat([param.min, param.max].filter((v) => v != null))
    let lo = Math.min(...vals), hi = Math.max(...vals)
    const pad = (hi - lo) * 0.1 || 1
    lo = Math.max(0, lo - pad); hi += pad
    // ปัดสเกลให้เป็นเลขกลม ๆ
    const raw = (hi - lo) / 4, mag = 10 ** Math.floor(Math.log10(raw))
    const step = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((s) => s >= raw)
    lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step
    const x = (i) => m.l + (pts.length === 1 ? iw / 2 : (i * iw) / (pts.length - 1))
    const y = (v) => m.t + ih - ((v - lo) / (hi - lo)) * ih
    const ticks = Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => lo + i * step)
    const every = Math.ceil(pts.length / Math.max(1, Math.floor(iw / 64)))
    const limits = [['สูงสุด', param.max], ['ต่ำสุด', param.min]].filter(([, v]) => v != null)

    g = (
      <>
        {ticks.map((t, i) => (
          <g key={i}>
            <line x1={m.l} x2={w - m.r} y1={y(t)} y2={y(t)} className="grid" />
            <text x={m.l - 6} y={y(t) + 4} textAnchor="end" className="ax">{fmt(t)}</text>
          </g>
        ))}
        {limits.map(([name, v]) => (
          <g key={name}>
            <line x1={m.l} x2={w - m.r} y1={y(v)} y2={y(v)} className="limit" />
            <text x={w - m.r - 4} y={y(v) - 5} textAnchor="end" className="limit-t">เกณฑ์{name} {v}</text>
          </g>
        ))}
        {pts.map((r, i) => i % every ? null : (
          <text key={r.date} x={x(i)} y={H - 6} textAnchor="middle" className="ax">
            {r.d.getDate()}/{r.d.getMonth() + 1}
          </text>
        ))}
        <polyline className="ln" points={pts.map((r, i) => `${x(i)},${y(r[param.key])}`).join(' ')} />
        {pts.map((r, i) => (
          <rect key={r.date} x={x(i) - 3} y={y(r[param.key]) - 3} width="6" height="6"
            className={isBad(param, r[param.key]) ? 'pt bad' : 'pt'}>
            <title>{dShort(r.d)} : {fmt(r[param.key])} {param.unit}</title>
          </rect>
        ))}
      </>
    )
  }

  return (
    <div className="chart" ref={box}>
      {pts.length === 0 ? <p className="muted pad">ไม่มีข้อมูล</p> : <svg width={w} height={H}>{g}</svg>}
    </div>
  )
}
