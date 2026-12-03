import { Drop, Refresh } from './Icons'

export default function Header({ updatedAt, loading, onReload }) {
  return (
    <header className="hdr">
      {/* วงน้ำกระเพื่อม — อยู่ด้านขวา ไม่ทับข้อความ */}
      <svg className="ripple" viewBox="0 0 600 260" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
        {[230, 180, 135, 95, 60, 30].map((r, i) => (
          <ellipse key={r} cx="420" cy="190" rx={r * 1.25} ry={r * 0.42} fill="none"
            stroke="#fff" strokeOpacity={0.12 + i * 0.07} strokeWidth="2" />
        ))}
      </svg>
      <div className="hdr-in">
        <div className="logo"><Drop size={40} strokeWidth={1.6} /></div>
        <div className="hdr-text">
          <div className="org">การประปาส่วนภูมิภาคสาขาบ้านบึง</div>
          <div className="org-en">PWA Ban Bueng</div>
        </div>
        <button className="reload" onClick={onReload} disabled={loading} aria-label="โหลดข้อมูลใหม่">
          <Refresh size={18} className={loading ? 'spin' : ''} />
          <span>{updatedAt ? updatedAt.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) : '--:--'}</span>
        </button>
      </div>
    </header>
  )
}
