import { useState } from 'react'
import { INSIGHT_CATS, type InsightCat } from '../../domain/data'
import { WIDGETS } from './widgetRegistry'
import type { WidgetProps } from './widgets'

export function Dashboard({ data, update }: WidgetProps) {
  const [editing, setEditing] = useState(false)
  const { config } = data
  const available = WIDGETS.filter((w) => !w.only || w.only === data.kind)
  // Saved order first, then any widgets added since
  const saved = config.widgets.filter((c) => available.some((w) => w.id === c.id))
  const ordered = [...saved, ...available.filter((w) => !saved.some((c) => c.id === w.id)).map((w) => ({ id: w.id, enabled: true }))]

  const setConfig = (patch: Partial<typeof config>) => update((d) => ({ ...d, config: { ...d.config, widgets: ordered, ...patch } }))
  const move = (i: number, dir: -1 | 1) => {
    const next = [...ordered]
    ;[next[i], next[i + dir]] = [next[i + dir], next[i]]
    setConfig({ widgets: next })
  }
  const toggleCat = (c: InsightCat) =>
    setConfig({ insightCats: config.insightCats.includes(c) ? config.insightCats.filter((x) => x !== c) : [...config.insightCats, c] })

  return (
    <>
      <div className="toolbar">
        <h2>Dashboard</h2>
        <button className={editing ? 'on' : ''} onClick={() => setEditing(!editing)}>⚙ Customize</button>
      </div>
      {editing && (
        <section className="card">
          <div className="two-col">
            <div>
              <h3>Widgets</h3>
              <ul className="tasks">
                {ordered.map((c, i) => (
                  <li key={c.id}>
                    <label className="inline">
                      <input type="checkbox" checked={c.enabled} onChange={() => setConfig({ widgets: ordered.map((x) => (x.id === c.id ? { ...x, enabled: !x.enabled } : x)) })} />
                      {WIDGETS.find((w) => w.id === c.id)?.title}
                    </label>
                    <span>
                      <button disabled={i === 0} onClick={() => move(i, -1)}>↑</button>{' '}
                      <button disabled={i === ordered.length - 1} onClick={() => move(i, 1)}>↓</button>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Insight categories</h3>
              <div className="chips">
                {INSIGHT_CATS.filter((c) => !(data.kind === 'male' && c.id === 'cycle')).map((c) => (
                  <button key={c.id} className={config.insightCats.includes(c.id) ? 'on' : ''} onClick={() => toggleCat(c.id)}>{c.label}</button>
                ))}
              </div>
              <h3>Targets</h3>
              <div className="grid">
                <label>Sleep target (hrs)<input type="number" step="0.5" value={config.sleepTarget} onChange={(e) => setConfig({ sleepTarget: +e.target.value || 7 })} /></label>
                {data.kind === 'female' && <label>Supplement adherence goal (%)<input type="number" value={config.supplementTarget} onChange={(e) => setConfig({ supplementTarget: +e.target.value || 80 })} /></label>}
              </div>
            </div>
          </div>
        </section>
      )}
      <div className="widgets">
        {ordered.filter((c) => c.enabled).map((c) => {
          const w = WIDGETS.find((x) => x.id === c.id)!
          return (
            <section key={w.id} className={`card${w.wide ? ' wide' : ''}`}>
              <h3>{w.title}</h3>
              {w.render({ data, update })}
            </section>
          )
        })}
      </div>
    </>
  )
}
