import { useState } from 'react'
import { Trend } from '../shared/ui'
import {
  DOC_CATEGORIES, MARKERS, markerRange, markersFor, rangeText, supplementsFor, symptomsFor, today, uid,
  type AppData, type DailyLog, type Phase,
} from '../../domain/data'
import { flagFor } from '../../domain/insights'
import { PHASE_LABEL, flagLabel } from '../shared/labels'

type Update = (fn: (d: AppData) => AppData) => void
interface P { data: AppData; update: Update }
interface DocumentStorage {
  saveFile: (id: string, file: Blob) => Promise<void>
  loadFile: (id: string) => Promise<Blob | undefined>
  deleteFile: (id: string) => Promise<void>
}


const num = (v: string) => (v === '' ? undefined : Number(v))

export function DailyLogView({ data, update }: P) {
  const [date, setDate] = useState(today())
  const existing = data.logs.find((l) => l.date === date)
  const blank: DailyLog = { date, symptoms: [], supplements: [] }
  const log = existing ?? blank
  const save = (patch: Partial<DailyLog>) =>
    update((d) => {
      const cur = d.logs.find((l) => l.date === date) ?? blank
      const next = { ...cur, ...patch }
      return { ...d, logs: [...d.logs.filter((l) => l.date !== date), next].sort((a, b) => a.date.localeCompare(b.date)) }
    })
  const toggle = (k: 'symptoms' | 'supplements', v: string) =>
    save({ [k]: log[k].includes(v) ? log[k].filter((x) => x !== v) : [...log[k], v] })
  const field = (label: string, k: keyof DailyLog, step = '0.1') => (
    <label>{label}
      <input type="number" step={step} value={(log[k] as number | undefined) ?? ''} onChange={(e) => save({ [k]: num(e.target.value) })} />
    </label>
  )
  return (
    <section className="card">
      <h2>Daily log</h2>
      <label>Date <input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
      <div className="grid">
        {field('Weight (kg)', 'weightKg')}
        {field('BP systolic', 'sys', '1')}
        {field('BP diastolic', 'dia', '1')}
        {field('Resting HR', 'restingHr', '1')}
        {data.kind === 'female' && field('Basal temp (°C)', 'bbtC', '0.01')}
        {field('Sleep (hrs)', 'sleepHrs')}
        {field('Water (L)', 'waterL')}
        {field('Exercise (min)', 'exerciseMin', '1')}
        <label>Mood (1-5)<input type="range" min={1} max={5} value={log.mood ?? 3} onChange={(e) => save({ mood: +e.target.value })} /> {log.mood ?? '-'}</label>
        <label>Energy (1-5)<input type="range" min={1} max={5} value={log.energy ?? 3} onChange={(e) => save({ energy: +e.target.value })} /> {log.energy ?? '-'}</label>
        {data.kind === 'male' && field('Ejaculations today', 'ejac', '1')}
      </div>
      {data.kind === 'female' && <label className="inline"><input type="checkbox" checked={!!log.period} onChange={(e) => save({ period: e.target.checked })} /> Period / bleeding today</label>}
      <h3>Supplements taken</h3>
      <div className="chips">{supplementsFor(data.kind).map((s) => <button key={s} className={log.supplements.includes(s) ? 'on' : ''} onClick={() => toggle('supplements', s)}>{s}</button>)}</div>
      <h3>Symptoms</h3>
      <div className="chips">{symptomsFor(data.kind).map((s) => <button key={s} className={log.symptoms.includes(s) ? 'on' : ''} onClick={() => toggle('symptoms', s)}>{s}</button>)}</div>
      <label>Notes<textarea value={log.notes ?? ''} onChange={(e) => save({ notes: e.target.value })} /></label>
      {existing && <button className="danger" onClick={() => update((d) => ({ ...d, logs: d.logs.filter((l) => l.date !== date) }))}>Delete this day</button>}
    </section>
  )
}
export function Labs({ data, update }: P) {
  const available = markersFor(data.kind)
  const [marker, setMarker] = useState(available[0].name)
  const [date, setDate] = useState(today())
  const [value, setValue] = useState('')
  const [custom, setCustom] = useState('')
  const def = MARKERS.find((m) => m.name === marker)
  const names = [...new Set([...available.map((m) => m.name), ...data.labs.map((l) => l.marker)])]
  const series = data.labs.filter((l) => l.marker === marker).sort((a, b) => a.date.localeCompare(b.date))
  const add = () => {
    const name = custom.trim() || marker
    if (value === '' || isNaN(+value)) return
    update((d) => ({ ...d, labs: [...d.labs, { id: uid(), date, marker: name, value: +value }] }))
    setValue(''); setCustom('')
  }
  return (
    <>
      <section className="card">
        <h2>Add lab result</h2>
        <div className="grid">
          <label>Marker<select value={marker} onChange={(e) => setMarker(e.target.value)}>{names.map((n) => <option key={n}>{n}</option>)}</select></label>
          <label>…or custom marker<input value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="e.g. Zinc" /></label>
          <label>Date<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label>Value {def && `(${def.unit})`}<input type="number" step="any" value={value} onChange={(e) => setValue(e.target.value)} /></label>
        </div>
        <button onClick={add}>Add</button>
        {def && <p className="muted">Reference: {markerRange(def, data.kind).low ?? '–'} to {markerRange(def, data.kind).high ?? '–'} {def.unit}. {def.note} Your lab's own range takes priority.</p>}
      </section>
      <section className="card">
        <h3>{marker} over time</h3>
        <Trend rows={series} keys={['value']} band={def ? [markerRange(def, data.kind).low, markerRange(def, data.kind).high] : undefined} />
      </section>
      <section className="card">
        <h3>All results</h3>
        <table>
          <thead><tr><th>Date</th><th>Marker</th><th>Value</th><th>Reference range</th><th>Status</th><th /></tr></thead>
          <tbody>
            {[...data.labs].sort((a, b) => b.date.localeCompare(a.date)).map((l) => {
              const f = flagFor(l.marker, l.value, data.kind)
              return (
                <tr key={l.id}>
                  <td>{l.date}</td><td>{l.marker}</td><td>{l.value} {MARKERS.find((m) => m.name === l.marker)?.unit}</td>
                  <td className="muted">{rangeText(MARKERS.find((m) => m.name === l.marker), data.kind)} {MARKERS.find((m) => m.name === l.marker)?.unit}</td>
                  <td className={f}>{flagLabel(f)}</td>
                  <td><button className="danger" onClick={() => update((d) => ({ ...d, labs: d.labs.filter((x) => x.id !== l.id) }))}>×</button></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </section>
    </>
  )
}

export function Documents({ data, update, saveFile, loadFile, deleteFile }: P & DocumentStorage) {
  const [category, setCategory] = useState(DOC_CATEGORIES[0])
  const [date, setDate] = useState('2026-09-01')
  const upload = async (files: FileList | null) => {
    if (!files) return
    for (const f of Array.from(files)) {
      const id = uid()
      await saveFile(id, f)
      update((d) => ({ ...d, docs: [...d.docs, { id, name: f.name, date, category, type: f.type, size: f.size }] }))
    }
  }
  const open = async (id: string, download: boolean, name: string) => {
    const blob = await loadFile(id)
    if (!blob) return
    const url = URL.createObjectURL(blob)
    const viewable = /^(application\/pdf|image\/(png|jpe?g|gif|webp))$/.test(blob.type)
    if (download || !viewable) {
      const a = document.createElement('a')
      a.href = url; a.download = name; a.click()
    } else window.open(url, '_blank')
  }
  return (
    <section className="card">
      <h2>Documents</h2>
      <p className="muted">Files are stored only in this browser (IndexedDB) and never uploaded anywhere.</p>
      <div className="grid">
        <label>Category<select value={category} onChange={(e) => setCategory(e.target.value)}>{DOC_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label>Document date<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <label>Files<input type="file" multiple onChange={(e) => { upload(e.target.files); e.target.value = '' }} /></label>
      </div>
      <table>
        <thead><tr><th>Date</th><th>Name</th><th>Category</th><th>Size</th><th /></tr></thead>
        <tbody>
          {[...data.docs].sort((a, b) => b.date.localeCompare(a.date)).map((d) => (
            <tr key={d.id}>
              <td>{d.date}</td><td>{d.name}</td><td>{d.category}</td><td>{(d.size / 1024).toFixed(0)} KB</td>
              <td>
                <button onClick={() => open(d.id, false, d.name)}>View</button>{' '}
                <button onClick={() => open(d.id, true, d.name)}>Download</button>{' '}
                <button className="danger" onClick={async () => { await deleteFile(d.id); update((x) => ({ ...x, docs: x.docs.filter((y) => y.id !== d.id) })) }}>×</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

export function Checklist({ data, update }: P) {
  const [text, setText] = useState('')
  const [phase, setPhase] = useState<Phase>(data.profile.phase)
  const tasks = data.tasks.filter((t) => t.phase === phase)
  return (
    <section className="card">
      <h2>Checklist</h2>
      <div className="chips">{(Object.keys(PHASE_LABEL) as Phase[]).map((p) => <button key={p} className={p === phase ? 'on' : ''} onClick={() => setPhase(p)}>{PHASE_LABEL[p]}</button>)}</div>
      <ul className="tasks">
        {tasks.map((t) => (
          <li key={t.id}>
            <label className="inline"><input type="checkbox" checked={t.done} onChange={() => update((d) => ({ ...d, tasks: d.tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)) }))} /> <span className={t.done ? 'done' : ''}>{t.text}</span></label>
            {t.custom && <button className="danger" onClick={() => update((d) => ({ ...d, tasks: d.tasks.filter((x) => x.id !== t.id) }))}>×</button>}
          </li>
        ))}
      </ul>
      <form onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; update((d) => ({ ...d, tasks: [...d.tasks, { id: uid(), phase, text: text.trim(), done: false, custom: true }] })); setText('') }}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Add your own item" /> <button>Add</button>
      </form>
    </section>
  )
}

export function Settings({ data, update, replace }: P & { replace: (d: AppData) => void }) {
  const { profile } = data
  const set = (patch: Partial<typeof profile>) => update((d) => ({ ...d, profile: { ...d.profile, ...patch } }))
  const exportJson = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
    a.download = `health-tracker-backup-${today()}.json`
    a.click()
  }
  const importJson = async (f?: File) => {
    if (!f) return
    try { replace({ ...JSON.parse(await f.text()), kind: data.kind }) } catch { alert('Invalid backup file') }
  }
  return (
    <section className="card">
      <h2>Profile & backup</h2>
      <div className="grid">
        <label>Birth year<input type="number" value={profile.birthYear} onChange={(e) => set({ birthYear: +e.target.value })} /></label>
        <label>Height (cm)<input type="number" value={profile.heightCm ?? ''} onChange={(e) => set({ heightCm: num(e.target.value) })} /></label>
        <label>Phase<select value={profile.phase} onChange={(e) => set({ phase: e.target.value as Phase })}>{(Object.keys(PHASE_LABEL) as Phase[]).map((p) => <option key={p} value={p}>{PHASE_LABEL[p]}</option>)}</select></label>
        <label>{profile.phase === 'preconception' ? 'Target conception date' : profile.phase === 'pregnancy' ? 'Due date' : 'Delivery date'}<input type="date" value={profile.targetDate} onChange={(e) => set({ targetDate: e.target.value })} /></label>
      </div>
      <h3>Supplement plan</h3>
      <p className="muted">Dose and how many times per week you take each one. Adherence on the dashboard is measured against this.</p>
      <div className="grid">
        {supplementsFor(data.kind).map((s) => {
          const plan = profile && data.config.supplementPlan?.[s]
          const save = (patch: Partial<{ dose: string; perWeek: number }>) =>
            update((d) => ({ ...d, config: { ...d.config, supplementPlan: { ...d.config.supplementPlan, [s]: { dose: '', perWeek: 7, ...d.config.supplementPlan?.[s], ...patch } } } }))
          return (
            <div key={s} className="plan">
              <b>{s}</b>
              <input placeholder="Dose, e.g. 6,000 IU" value={plan?.dose ?? ''} onChange={(e) => save({ dose: e.target.value })} />
              <label className="inline">per week <input type="number" min={1} max={14} value={plan?.perWeek ?? 7} onChange={(e) => save({ perWeek: Math.max(+e.target.value || 7, 1) })} style={{ width: 60 }} /></label>
            </div>
          )
        })}
      </div>
      <h3>Backup (data only, uploaded documents are not included)</h3>
      <button onClick={exportJson}>Export JSON</button>{' '}
      <label className="inline">Import JSON <input type="file" accept=".json" onChange={(e) => importJson(e.target.files?.[0])} /></label>
    </section>
  )
}
