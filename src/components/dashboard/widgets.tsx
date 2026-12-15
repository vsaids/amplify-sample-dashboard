import type { ReactNode } from 'react'
import { MARKERS, rangeText, supplementsFor, type AppData } from '../../domain/data'
import { bmiCategory, bmiOf, buildInsights, cycleStarts, flagFor, glucoseCategory, hba1cCategory } from '../../domain/insights'
import { autoMilestones } from '../../domain/milestones'
import { Trend } from '../shared/ui'
import { PHASE_LABEL, flagLabel } from '../shared/labels'

export interface WidgetProps {
  data: AppData
  update: (fn: (d: AppData) => AppData) => void
}

export interface WidgetDef {
  id: string
  title: string
  wide?: boolean
  only?: 'male' | 'female'
  render: (p: WidgetProps) => ReactNode
}

const sortedLogs = (d: AppData) => [...d.logs].sort((a, b) => a.date.localeCompare(b.date))
const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length

export function Status({ data }: WidgetProps) {
  const { profile } = data
  const days = Math.round((new Date(profile.targetDate).getTime() - Date.now()) / 864e5)
  const age = new Date().getFullYear() - profile.birthYear
  let status: string
  if (profile.phase === 'pregnancy') status = `Week ${Math.min(Math.max(40 - Math.round(days / 7), 0), 42)} of 40 · due ${profile.targetDate}`
  else if (profile.phase === 'postpartum') status = `${Math.max(Math.round(-days / 7), 0)} weeks postpartum`
  else status = days > 0 ? `${days} days until target date (${profile.targetDate})` : 'Actively trying / planning'
  const tasks = data.tasks.filter((t) => t.phase === profile.phase)
  const done = tasks.filter((t) => t.done).length
  const lastW = [...data.logs].filter((l) => l.weightKg).sort((a, b) => b.date.localeCompare(a.date))[0]
  return (
    <>
      <p className="big">{PHASE_LABEL[profile.phase]}</p>
      <p>{status}</p>
      <div className="stats">
        <div><b>{age}</b><span>age</span></div>
        <div><b>{lastW?.weightKg ?? '–'}</b><span>kg</span></div>
        <div><b>{data.logs.length}</b><span>logs</span></div>
        <div><b>{data.labs.length}</b><span>lab values</span></div>
        <div><b>{data.docs.length}</b><span>documents</span></div>
      </div>
      <div className="bar"><div style={{ width: `${tasks.length ? (done / tasks.length) * 100 : 0}%` }} /></div>
      <p className="muted">Checklist {done}/{tasks.length}</p>
    </>
  )
}
export function Insights({ data }: WidgetProps) {
  const list = buildInsights(data)
  return (
    <>
      <ul className="insights">{list.map((i, k) => <li key={k} className={i.level}>{i.text}</li>)}</ul>
      <p className="muted">General information only, not medical advice.</p>
    </>
  )
}

export function Upcoming({ data }: WidgetProps) {
  const t = new Date().toISOString().slice(0, 10)
  const end = new Date(Date.now() + 120 * 864e5).toISOString().slice(0, 10)
  const list = [
    ...data.events.filter((e) => !e.done).map((e) => ({ date: e.date, title: e.title, mine: true })),
    ...autoMilestones(data).map((m) => ({ ...m, mine: false })),
  ].filter((x) => x.date >= t && x.date <= end).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 8)
  if (!list.length) return <p className="muted">Nothing in the next 120 days. Add events in the Calendar tab.</p>
  return (
    <ul className="tasks">
      {list.map((x, i) => (
        <li key={i}><span><span className={`pill ${x.mine ? 'event' : 'milestone'}`}>{x.date}</span> {x.title}</span></li>
      ))}
    </ul>
  )
}

export function Weight({ data }: WidgetProps) {
  const rows = sortedLogs(data).filter((l) => l.weightKg)
  const bmi = bmiOf(data)
  return (
    <>
      {bmi ? (
        <p>BMI <b>{bmi.toFixed(1)}</b> <span className={`badge ${bmiCategory(bmi).tone}`}>{bmiCategory(bmi).label}</span> <span className="muted">(healthy 18.5–24.9)</span></p>
      ) : <p className="muted">Set height in Settings to see BMI.</p>}
      <Trend rows={rows} keys={['weightKg']} />
    </>
  )
}

export const Bp = ({ data }: WidgetProps) => <Trend rows={sortedLogs(data).filter((l) => l.sys)} keys={['sys', 'dia']} colors={['#d6336c', '#1c7ed6']} />

export const Sleep = ({ data }: WidgetProps) => (
  <Trend rows={sortedLogs(data).filter((l) => l.sleepHrs || l.mood || l.energy)} keys={['sleepHrs', 'mood', 'energy']} colors={['#5f3dc4', '#e8590c', '#2b8a3e']} />
)

export function LatestLabs({ data }: WidgetProps) {
  const latest = new Map<string, { value: number; date: string }>()
  for (const l of [...data.labs].sort((a, b) => a.date.localeCompare(b.date))) latest.set(l.marker, l)
  if (!latest.size) return <p className="muted">No lab values yet. Add them in the Labs tab.</p>
  return (
    <table>
      <tbody>
        {[...latest].map(([m, x]) => {
          const f = flagFor(m, x.value, data.kind)
          return <tr key={m}><td>{m}</td><td>{x.value} {MARKERS.find((d) => d.name === m)?.unit}</td><td className="muted">{rangeText(MARKERS.find((d) => d.name === m), data.kind)}</td><td className={f}>{flagLabel(f)}</td><td className="muted">{x.date}</td></tr>
        })}
      </tbody>
    </table>
  )
}

export function Supplements({ data }: WidgetProps) {
  const since = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10)
  const month = data.logs.filter((l) => l.date >= since)
  if (!month.length) return <p className="muted">Log supplements in the Daily log to see 30-day adherence.</p>
  return (
    <div>
      {supplementsFor(data.kind).map((s) => {
        const plan = data.config.supplementPlan?.[s]
        const perWeek = plan?.perWeek ?? 7
        const taken = month.filter((l) => l.supplements.includes(s)).length
        const expected = Math.max((perWeek * 30) / 7, 1)
        const pct = Math.min((taken / expected) * 100, 100)
        return (
          <div key={s} className="adh">
            <span title={plan?.dose}>{s}{plan?.dose ? <small className="muted"> {plan.dose}{perWeek < 7 ? `, ${perWeek}x/wk` : ''}</small> : null}</span>
            <div className="bar"><div style={{ width: `${pct}%` }} /></div>
            <span>{pct.toFixed(0)}%</span>
          </div>
        )
      })}
    </div>
  )
}

export function BloodSugar({ data }: WidgetProps) {
  const series = (m: string) => [...data.labs].filter((l) => l.marker === m).sort((a, b) => a.date.localeCompare(b.date))
  const a1c = series('HbA1c')
  const glu = series('Fasting glucose')
  if (!a1c.length && !glu.length) return <p className="muted">Add HbA1c or fasting glucose in the Labs tab to see your blood sugar indicator.</p>
  const lastA = a1c[a1c.length - 1]
  const lastG = glu[glu.length - 1]
  // Gauge spans 4%-8% HbA1c with zones at 5.7 and 6.5
  const pos = lastA ? Math.min(Math.max(((lastA.value - 4) / 4) * 100, 0), 100) : 0
  return (
    <>
      {lastA && (
        <>
          <p>HbA1c <b>{lastA.value}%</b> <span className={`badge ${hba1cCategory(lastA.value).tone}`}>{hba1cCategory(lastA.value).label}</span> <span className="muted">{lastA.date}</span></p>
          <div className="gauge"><i style={{ left: `${pos}%` }} /></div>
          <div className="gauge-labels"><span>4%</span><span>Normal &lt;5.7</span><span>Pre 5.7–6.4</span><span>Diabetes ≥6.5</span></div>
        </>
      )}
      {lastG && <p>Fasting glucose <b>{lastG.value} mg/dL</b> <span className={`badge ${glucoseCategory(lastG.value).tone}`}>{glucoseCategory(lastG.value).label}</span> <span className="muted">{lastG.date}</span></p>}
      <Trend rows={a1c} keys={['value']} band={[4, 5.6]} height={140} />
    </>
  )
}

export function Ejaculation({ data }: WidgetProps) {
  const logs = data.logs.filter((l) => l.ejac).sort((a, b) => a.date.localeCompare(b.date))
  if (!logs.length) return <p className="muted">Log ejaculations in the Daily log to see frequency stats.</p>
  const since = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10)
  const month = logs.filter((l) => l.date >= since).reduce((s, l) => s + l.ejac!, 0)
  const last = logs[logs.length - 1].date
  const daysSince = Math.floor((Date.now() - new Date(last + 'T12:00:00').getTime()) / 864e5)
  return (
    <div className="stats">
      <div><b>{month}</b><span>last 30 days</span></div>
      <div><b>{((month / 30) * 7).toFixed(1)}</b><span>per week</span></div>
      <div><b>{daysSince}</b><span>days since last ({last})</span></div>
    </div>
  )
}

export function Cycle({ data }: WidgetProps) {
  const starts = cycleStarts(data)
  if (starts.length < 2) return <p className="muted">Mark period days in the Daily log (two or more cycles) to see cycle stats.</p>
  const gaps = starts.slice(1).map((d, i) => Math.round((new Date(d).getTime() - new Date(starts[i]).getTime()) / 864e5))
  const a = avg(gaps)
  const next = new Date(new Date(starts[starts.length - 1]).getTime() + a * 864e5).toISOString().slice(0, 10)
  return (
    <>
      <div className="stats"><div><b>{a.toFixed(0)}</b><span>avg cycle (days)</span></div><div><b>{starts.length}</b><span>cycles</span></div><div><b>{next}</b><span>next period</span></div></div>
      <p className="muted">Recent cycles: {gaps.slice(-6).join(', ')} days</p>
    </>
  )
}

export function ChecklistWidget({ data, update }: WidgetProps) {
  const open = data.tasks.filter((t) => t.phase === data.profile.phase && !t.done).slice(0, 6)
  if (!open.length) return <p className="muted">All checklist items done for this phase 🎉</p>
  return (
    <ul className="tasks">
      {open.map((t) => (
        <li key={t.id}><label className="inline"><input type="checkbox" checked={false} onChange={() => update((d) => ({ ...d, tasks: d.tasks.map((x) => (x.id === t.id ? { ...x, done: true } : x)) }))} /> {t.text}</label></li>
      ))}
    </ul>
  )
}
