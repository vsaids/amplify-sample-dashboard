import { useMemo, useState } from 'react'
import { today, uid, type AppData, type CalEvent } from '../../domain/data'
import { autoMilestones } from '../../domain/milestones'

interface Item {
  type: 'event' | 'milestone' | 'period' | 'ejac' | 'log' | 'lab' | 'doc'
  text: string
  eventId?: string
  done?: boolean
}

const pad = (n: number) => String(n).padStart(2, '0')
const key = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`

function itemsByDate(data: AppData): Map<string, Item[]> {
  const map = new Map<string, Item[]>()
  const push = (date: string, item: Item) => map.set(date, [...(map.get(date) ?? []), item])
  data.events.forEach((e) => push(e.date, { type: 'event', text: e.title, eventId: e.id, done: e.done }))
  autoMilestones(data).forEach((m) => push(m.date, { type: 'milestone', text: m.title }))
  data.logs.forEach((l) => {
    if (l.period) push(l.date, { type: 'period', text: 'Period' })
    if (l.ejac) push(l.date, { type: 'ejac', text: `Ejaculation x${l.ejac}` })
    push(l.date, { type: 'log', text: 'Daily log' })
  })
  data.labs.forEach((l) => push(l.date, { type: 'lab', text: `${l.marker}: ${l.value}` }))
  data.docs.forEach((d) => push(d.date, { type: 'doc', text: d.name }))
  return map
}

export function CalendarView({ data, update }: { data: AppData; update: (fn: (d: AppData) => AppData) => void }) {
  const now = new Date()
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() })
  const [selected, setSelected] = useState(today())
  const [title, setTitle] = useState('')
  const [kind, setKind] = useState<CalEvent['kind']>('appointment')
  const [filter, setFilter] = useState<Record<Item['type'], boolean>>({ event: true, milestone: true, period: true, ejac: true, log: true, lab: true, doc: true })
  const items = useMemo(() => itemsByDate(data), [data])

  const first = new Date(ym.y, ym.m, 1).getDay()
  const days = new Date(ym.y, ym.m + 1, 0).getDate()
  const cells = [...Array(first).fill(0), ...Array.from({ length: days }, (_, i) => i + 1)]
  const shift = (n: number) => { const d = new Date(ym.y, ym.m + n, 1); setYm({ y: d.getFullYear(), m: d.getMonth() }) }
  const selItems = (items.get(selected) ?? []).filter((i) => filter[i.type])

  const addEvent = () => {
    if (!title.trim()) return
    update((d) => ({ ...d, events: [...d.events, { id: uid(), date: selected, title: title.trim(), kind }] }))
    setTitle('')
  }

  return (
    <div className="calendar-layout">
      <section className="card">
        <div className="cal-head">
          <button onClick={() => shift(-1)}>‹</button>
          <h2>{new Date(ym.y, ym.m, 1).toLocaleString(undefined, { month: 'long', year: 'numeric' })}</h2>
          <button onClick={() => shift(1)}>›</button>
          <button onClick={() => { setYm({ y: now.getFullYear(), m: now.getMonth() }); setSelected(today()) }}>Today</button>
        </div>
        <div className="cal-grid">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div key={d} className="cal-dow">{d}</div>)}
          {cells.map((d, i) => {
            if (!d) return <div key={i} />
            const k = key(ym.y, ym.m, d)
            const list = (items.get(k) ?? []).filter((x) => filter[x.type])
            return (
              <div key={i} className={`cal-cell${k === selected ? ' sel' : ''}${k === today() ? ' today' : ''}`} onClick={() => setSelected(k)}>
                <span className="cal-num">{d}</span>
                {list.slice(0, 3).map((x, j) => <span key={j} className={`pill ${x.type}${x.done ? ' done' : ''}`} title={x.text}>{x.text}</span>)}
                {list.length > 3 && <span className="muted">+{list.length - 3} more</span>}
              </div>
            )
          })}
        </div>
        <div className="chips legend">
          {([['event', 'My events'], ['milestone', 'Milestones'], ['period', 'Period'], ['ejac', 'Ejaculation'], ['log', 'Daily logs'], ['lab', 'Labs'], ['doc', 'Documents']] as const).filter(([t]) => (data.kind === 'male' ? t !== 'period' : t !== 'ejac')).map(([t, label]) => (
            <button key={t} className={`pill ${t}${filter[t] ? '' : ' off'}`} onClick={() => setFilter({ ...filter, [t]: !filter[t] })}>{label}</button>
          ))}
        </div>
      </section>
      <section className="card">
        <h2>{selected}</h2>
        {selItems.length === 0 && <p className="muted">Nothing on this day.</p>}
        <ul className="tasks">
          {selItems.map((x, i) => (
            <li key={i}>
              <span><span className={`pill ${x.type}`}>{x.type}</span> <span className={x.done ? 'done' : ''}>{x.text}</span></span>
              {x.eventId && (
                <span>
                  <button onClick={() => update((d) => ({ ...d, events: d.events.map((e) => (e.id === x.eventId ? { ...e, done: !e.done } : e)) }))}>{x.done ? 'Undo' : 'Done'}</button>{' '}
                  <button className="danger" onClick={() => update((d) => ({ ...d, events: d.events.filter((e) => e.id !== x.eventId) }))}>×</button>
                </span>
              )}
            </li>
          ))}
        </ul>
        <h3>Add to this day</h3>
        <div className="grid">
          <label>Title<input value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addEvent()} placeholder="e.g. OB appointment" /></label>
          <label>Type<select value={kind} onChange={(e) => setKind(e.target.value as CalEvent['kind'])}><option value="appointment">Appointment</option><option value="milestone">Milestone</option><option value="other">Other</option></select></label>
        </div>
        <button onClick={addEvent}>Add</button>
      </section>
    </div>
  )
}
