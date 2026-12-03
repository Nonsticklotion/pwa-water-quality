import { fmt, isBad, stdText } from '../utils'
import { Check, Alert } from './Icons'

export default function MetricCard({ param, value, icon: Icon }) {
  const bad = isBad(param, value)
  const none = value == null
  return (
    <div className={`metric${bad ? ' is-bad' : ''}`}>
      <div className="m-icon"><Icon size={26} /></div>
      <div className="m-label">{param.label}</div>
      <div className="m-value">{none ? '–' : fmt(value)}</div>
      <div className="m-unit">{param.unit || ' '}</div>
      {!none && (
        <div className={`pill ${bad ? 'bad' : 'ok'}`}>
          {bad ? <Alert size={15} /> : <Check size={15} />}
          {bad ? 'เกินเกณฑ์' : 'ผ่านเกณฑ์'}
        </div>
      )}
      <div className="m-std">เกณฑ์มาตรฐาน: {stdText(param)}{param.unit && ` ${param.unit}`}</div>
    </div>
  )
}
