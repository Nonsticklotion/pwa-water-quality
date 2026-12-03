// ไอคอน SVG เส้น (ไม่ต้องใช้ library)
const S = ({ children, size = 24, ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>
    {children}
  </svg>
)

export const Drop = (p) => (
  <S {...p}><path d="M12 2.8c3.6 4.3 6.4 8 6.4 11.4a6.4 6.4 0 0 1-12.8 0C5.6 10.8 8.4 7.1 12 2.8Z" /><path d="M9 14.5a3 3 0 0 0 3 3" /></S>
)
export const Flask = (p) => (
  <S {...p}><path d="M9.5 3h5" /><path d="M10 3v6.2L4.8 18.4A1.8 1.8 0 0 0 6.4 21h11.2a1.8 1.8 0 0 0 1.6-2.6L14 9.2V3" /><path d="M7.4 15h9.2" /></S>
)
export const Shield = (p) => (
  <S {...p}><path d="M12 3 5 5.8v5.6c0 4.4 3 8.2 7 9.6 4-1.4 7-5.2 7-9.6V5.8L12 3Z" /><path d="M12 9v5.5M9.25 11.75h5.5" /></S>
)
export const Pin = (p) => (
  <S {...p}><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.3" /></S>
)
export const Chart = (p) => (
  <S {...p}><path d="M5 20V12M10 20V8M15 20v-6M20 20V5" /></S>
)
export const Beaker = (p) => (
  <S {...p}><path d="M5 3h14M6.5 3v14.5A3.5 3.5 0 0 0 10 21h4a3.5 3.5 0 0 0 3.5-3.5V3" /><path d="M6.5 11h11" /></S>
)
export const Check = (p) => (<S {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></S>)
export const Alert = (p) => (<S {...p}><path d="M12 8v5M12 16.5v.01" /><circle cx="12" cy="12" r="9" /></S>)
export const Refresh = (p) => (<S {...p}><path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 4v7h-7" /></S>)
