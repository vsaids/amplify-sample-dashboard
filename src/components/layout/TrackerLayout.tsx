import { useState, type ReactNode } from 'react'

const TABS = [
  ['Dashboard', '🏠'], ['Calendar', '📅'], ['Daily log', '📝'], ['Labs', '🧪'],
  ['Documents', '📄'], ['Checklist', '✅'], ['Settings', '⚙️'],
] as const

export type Tab = (typeof TABS)[number][0]

interface TrackerLayoutProps {
  storageDescription: string
  children: (tab: Tab) => ReactNode
}

export function TrackerLayout({ storageDescription, children }: TrackerLayoutProps) {
  const [tab, setTab] = useState<Tab>('Dashboard')

  return (
    <div className="shell">
      <aside>
        <h1>Health Tracker</h1>
        <p className="muted">{storageDescription}</p>
        <nav>
          {TABS.map(([name, icon]) => (
            <button key={name} className={name === tab ? 'on' : ''} onClick={() => setTab(name)}>{icon} {name}</button>
          ))}
        </nav>
      </aside>
      <main>{children(tab)}</main>
    </div>
  )
}
