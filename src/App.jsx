import { useEffect, useMemo, useState } from 'react'
import { useWaterData } from './sheet'
import { PARAMS } from './config'
import { isBad, dShort, dLong } from './utils'
import Header from './components/Header'
import MetricCard from './components/MetricCard'
import TrendCard from './components/TrendCard'
import MetalsCard from './components/MetalsCard'
import { Drop, Flask, Shield, Pin } from './components/Icons'

const TAP = PARAMS
const ICONS = { tapTurb: Drop, tapPH: Flask, chlorine: Shield }

export default function App() {
  const { rows, metals, loading, error, updatedAt, reload } = useWaterData()
  const [station, setStation] = useState('')
  const [date, setDate] = useState('')

  const stations = useMemo(() => [...new Set(rows.map((r) => r.station))], [rows])
  const stRows = useMemo(() => rows.filter((r) => r.station === station), [rows, station])
  const dates = useMemo(() => stRows.map((r) => r.date).reverse(), [stRows]) // ใหม่→เก่า

  // เลือกสถานีแรกเมื่อโหลดข้อมูลครั้งแรก
  useEffect(() => {
    if (!station && stations.length) setStation(stations[0])
  }, [stations, station])

  // เปลี่ยนสถานี → ไปวันล่าสุดของสถานีนั้น (ถ้าวันเดิมไม่มี)
  useEffect(() => {
    if (dates.length && !dates.includes(date)) setDate(dates[0])
  }, [dates, date])

  const rec = stRows.find((r) => r.date === date)

  // สรุปทุกสถานี ณ วันล่าสุดของแต่ละสถานี
  const overview = stations.map((s) => {
    const r = rows.filter((x) => x.station === s).at(-1)
    return { s, r, bad: r ? TAP.filter((p) => isBad(p, r[p.key])) : [] }
  })

  return (
    <>
      <Header updatedAt={updatedAt} loading={loading} onReload={reload} />

      <main className="wrap">
        {error && <p className="alert">{error}</p>}
        {!rows.length && loading && <div className="card skeleton">กำลังโหลดข้อมูล…</div>}

        {rows.length > 0 && (
          <div className="grid">
            <section className="card main">
              <div className="card-head">
                <div className="badge-icon"><Drop size={28} /></div>
                <div>
                  <h2>คุณภาพน้ำประปา (ถังน้ำใส)</h2>
                  <p className="sub">เลือกสถานีผลิตน้ำและวันที่ตรวจสอบ</p>
                </div>
              </div>

              <div className="stations">
                {stations.map((s) => (
                  <button key={s} className={s === station ? 'on' : ''} onClick={() => setStation(s)}>
                    <Pin size={20} /><span>{s}</span>
                  </button>
                ))}
              </div>

              <label className="field">
                <span>วันที่ตรวจสอบ</span>
                <select value={date} onChange={(e) => setDate(e.target.value)}>
                  {dates.map((d, i) => {
                    const r = stRows.find((x) => x.date === d)
                    return <option key={d} value={d}>{dShort(r.d)}{i === 0 ? ' (ล่าสุด)' : ''}</option>
                  })}
                </select>
              </label>

              {rec && (
                <>
                  <div className="metrics">
                    {TAP.map((p) => <MetricCard key={p.key} param={p} value={rec[p.key]} icon={ICONS[p.key]} />)}
                  </div>
                  <p className="dateline">ผลตรวจวันที่ {dLong(rec.d)}</p>
                </>
              )}
            </section>

            <aside className="side">
              <section className="card">
                <div className="card-head">
                  <div className="badge-icon soft"><Pin size={24} /></div>
                  <div>
                    <h2>ภาพรวมทุกสถานี</h2>
                    <p className="sub">ผลตรวจล่าสุดของแต่ละสถานี</p>
                  </div>
                </div>
                <ul className="overview">
                  {overview.map(({ s, r, bad }) => (
                    <li key={s}>
                      <button onClick={() => { setStation(s); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>
                        <span className="ov-name">{s}<small>{r ? dShort(r.d) : '–'}</small></span>
                        <span className={`pill ${bad.length ? 'bad' : 'ok'}`}>{bad.length ? `เกิน ${bad.length} ค่า` : 'ผ่าน'}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            </aside>

            {metals?.items?.length > 0 && (
              <div className="full">
                <MetalsCard metals={metals} station={station} />
              </div>
            )}

            <div className="full">
              <TrendCard station={station} rows={rows} selectedDate={date}
                onPickDate={(d) => { setDate(d); window.scrollTo({ top: 0, behavior: 'smooth' }) }} />
            </div>
          </div>
        )}
      </main>

      <footer className="foot">
        เกณฑ์คุณภาพน้ำประปา: ความขุ่นไม่เกิน 4 NTU · pH 6.5–8.5 · คลอรีนอิสระคงเหลือ 0.6–2.5 มก./ล.
      </footer>
    </>
  )
}
