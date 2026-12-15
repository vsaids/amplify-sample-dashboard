import { useState, type ReactNode } from 'react'

const TABS = [
  ['Dashboard', '🏠'], ['Calendar', '📅'], ['Daily log', '📝'], ['Labs', '🧪'],
  ['Documents', '📄'], ['Checklist', '✅'], ['Settings', '⚙️'],
] as const
const ADMIN_TAB = ['Admin', '🛡️'] as const

export type Tab = (typeof TABS)[number][0] | (typeof ADMIN_TAB)[0]

interface TrackerLayoutProps {
  storageDescription: string
  username: string
  email: string
  isAdmin: boolean
  onSignOut: () => void
  children: (tab: Tab) => ReactNode
}

export function TrackerLayout({ storageDescription, username, email, isAdmin, onSignOut, children }: TrackerLayoutProps) {
  const [tab, setTab] = useState<Tab>('Dashboard')
  const tabs = isAdmin ? [...TABS, ADMIN_TAB] : TABS

  return (
    <div className="shell">
      <aside>
        <h1>Health Tracker</h1>
        <p className="muted">{storageDescription}</p>
        <p className="account"><strong>{username}</strong><br /><span className="muted">{email}{isAdmin ? ' · Admin' : ''}</span></p>
        <nav>
          {tabs.map(([name, icon]) => (
            <button key={name} className={name === tab ? 'on' : ''} onClick={() => setTab(name)}>{icon} {name}</button>
          ))}
          <button onClick={onSignOut}>🔒 Sign out</button>
        </nav>
      </aside>
      <main>{children(tab)}</main>
    </div>
  )
}
