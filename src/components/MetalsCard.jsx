import { Check, Alert, Flask } from './Icons'

const isBadMetal = (it, r) =>
  r && r.v != null && !r.lt && ((it.max != null && r.v > it.max) || (it.min != null && r.v < it.min))

// ผลตรวจโลหะหนัก (ตรวจเป็นรอบ ไม่ใช่รายวัน)
export default function MetalsCard({ metals, station }) {
  if (!metals || !metals.items.length) return null
  const { items, stations, sampled, lab } = metals
  const has = stations.includes(station)
  const cols = has ? [station] : stations // ถ้าสถานีที่เลือกมีผลตรวจ แสดงเฉพาะสถานีนั้น
  const badCount = cols.reduce((n, s) => n + items.filter((it) => isBadMetal(it, it.results[s])).length, 0)

  return (
    <section className="card">
      <div className="card-head">
        <div className="badge-icon"><Flask size={26} /></div>
        <div>
          <h2>ผลตรวจวิเคราะห์ด้านสารพิษ (โลหะหนัก)</h2>
          <p className="sub">
            น้ำประปาในถังน้ำใส · {cols.map((s) => `สถานี${s}`).join(', ')}
          </p>
        </div>
        {cols.length > 0 && (
          <span className={`pill head-pill ${badCount ? 'bad' : 'ok'}`}>
            {badCount ? <Alert size={15} /> : <Check size={15} />}
            {badCount ? `เกินเกณฑ์ ${badCount} รายการ` : 'ผ่านเกณฑ์ทุกรายการ'}
          </span>
        )}
      </div>

      {!has && station && (
        <p className="info">สถานี{station}ยังไม่มีผลตรวจโลหะหนัก — แสดงผลของสถานีที่มีข้อมูล</p>
      )}

      <div className="metals">
        {items.map((it) => (
          <div key={it.name} className="metal">
            <div className="mt-name">
              <span className="sym">{it.symbol || it.name.slice(0, 2)}</span>
              <div>
                <b>{it.name}</b>
                <small>เกณฑ์ {it.stdText} {it.unit}</small>
              </div>
            </div>
            {cols.map((s) => {
              const r = it.results[s]
              const bad = isBadMetal(it, r)
              return (
                <div key={s} className={`mt-val${bad ? ' bad' : ''}`}>
                  {cols.length > 1 && <span className="mt-st">{s}</span>}
                  <span className="num">{r ? r.text : '–'}</span>
                  {r && (
                    <span className={`pill sm ${bad ? 'bad' : 'ok'}`}>
                      {bad ? 'เกินเกณฑ์' : 'ผ่าน'}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        ))}
      </div>

      {(sampled || lab) && (
        <div className="mt-notes">
          {sampled && <p>{sampled}</p>}
          {lab && <p>{lab}</p>}
        </div>
      )}
    </section>
  )
}
