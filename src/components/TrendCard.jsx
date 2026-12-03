import { useState } from 'react'
import { PARAMS } from '../config'
import { fmt, isBad, dShort, stdText } from '../utils'
import TrendChart from './TrendChart'
import { Chart } from './Icons'

const RANGES = [
  { id: 7, name: '7 วัน' },
  { id: 30, name: '30 วัน' },
  { id: 90, name: '90 วัน' },
  { id: 0, name: 'ทั้งหมด' },
]
const short = (p) => p.label

export default function TrendCard({ station, rows, selectedDate, onPickDate }) {
  const [key, setKey] = useState('tapTurb')
  const [range, setRange] = useState(30)
  const [showTable, setShowTable] = useState(false)
  const param = PARAMS.find((p) => p.key === key)

  const all = rows.filter((r) => r.station === station)
  const last = all.at(-1)?.d
  const list = range && last ? all.filter((r) => (last - r.d) / 864e5 < range) : all
  const badDays = list.filter((r) => isBad(param, r[key])).length

  return (
    <section className="card">
      <div className="card-head">
        <div className="badge-icon"><Chart size={26} /></div>
        <div>
          <h2>แนวโน้มคุณภาพน้ำ (ย้อนหลัง)</h2>
          <p className="sub">สถานี{station}</p>
        </div>
      </div>

      <div className="tabs" role="tablist">
        {PARAMS.map((p) => (
          <button key={p.key} role="tab" aria-selected={key === p.key}
            className={key === p.key ? 'on' : ''}
            onClick={() => setKey(p.key)}>{short(p)}</button>
        ))}
      </div>

      <div className="range-row">
        <div className="seg">
          {RANGES.map((r) => (
            <button key={r.id} className={range === r.id ? 'on' : ''} onClick={() => setRange(r.id)}>{r.name}</button>
          ))}
        </div>
        {(param.min != null || param.max != null) && (
          <span className={`note ${badDays ? 'bad' : ''}`}>
            เกณฑ์ {stdText(param)} · เกินเกณฑ์ {badDays} วัน
          </span>
        )}
      </div>

      <TrendChart rows={list} param={param} />

      <button className="link" onClick={() => setShowTable((v) => !v)}>
        {showTable ? 'ซ่อนตารางข้อมูล' : `ดูตารางข้อมูล (${list.length} วัน)`}
      </button>

      {showTable && (
        <div className="scroll">
          <table className="tbl">
            <thead>
              <tr>
                <th>วันที่</th>
                {PARAMS.map((p) => <th key={p.key} className={p.key === key ? 'sel' : ''}>{short(p)}</th>)}
              </tr>
            </thead>
            <tbody>
              {[...list].reverse().map((r) => (
                <tr key={r.date} className={r.date === selectedDate ? 'cur' : ''}
                  onClick={() => onPickDate(r.date)} title="ดูวันนี้">
                  <td>{dShort(r.d)}</td>
                  {PARAMS.map((p) => (
                    <td key={p.key} className={`${isBad(p, r[p.key]) ? 'bad ' : ''}${p.key === key ? 'sel' : ''}`}>
                      {fmt(r[p.key]) || '–'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
