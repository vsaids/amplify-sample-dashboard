import { useCallback, useEffect, useState } from 'react'
import { api } from './backend/api'
import { backend, isBackendConfigured } from './backend/client'
import { loadCurrentUser, type CurrentUser } from './backend/session'
import { useAppData } from './backend/store'
import { AdminUsers } from './components/admin/AdminUsers'
import { AuthScreen } from './components/auth/AuthScreen'
import { Checklist, DailyLogView, Documents, Labs, Settings } from './components/views'
import { Dashboard } from './components/dashboard/Dashboard'
import { CalendarView } from './components/calendar/CalendarView'
import { TrackerLayout, type Tab } from './components/layout/TrackerLayout'

function Tracker({ tab }: { tab: Exclude<Tab, 'Admin'> }) {
  const { data, error, update, replace } = useAppData()
  if (!data) return <p>{error || 'Loading…'}</p>
  const p = { data, update }
  return (
    <>
      {error && <div className="banner">{error}</div>}
      {tab === 'Dashboard' && <Dashboard {...p} />}
      {tab === 'Calendar' && <CalendarView {...p} />}
      {tab === 'Daily log' && <DailyLogView {...p} />}
      {tab === 'Labs' && <Labs {...p} />}
      {tab === 'Documents' && <Documents {...p} saveFile={api.putFile} loadFile={api.getFile} deleteFile={api.deleteFile} />}
      {tab === 'Checklist' && <Checklist {...p} />}
      {tab === 'Settings' && <Settings {...p} replace={replace} />}
    </>
  )
}

function Main({ user, onSignOut }: { user: CurrentUser; onSignOut: () => void }) {
  if (!user.enabled) {
    return (
      <div className="card" style={{ maxWidth: 360, margin: '60px auto' }}>
        <h2>Account disabled</h2>
        <p className="muted">An administrator has disabled this account.</p>
        <button onClick={onSignOut}>Sign out</button>
      </div>
    )
  }
  return (
    <TrackerLayout
      storageDescription="Private · stored in your AWS account"
      username={user.username}
      email={user.email}
      isAdmin={user.isAdmin}
      onSignOut={onSignOut}
    >
      {(tab) => (tab === 'Admin' ? (user.isAdmin ? <AdminUsers currentUserId={user.id} /> : null) : <Tracker tab={tab} />)}
    </TrackerLayout>
  )
}

type State = { status: 'loading' } | { status: 'out' } | { status: 'in'; user: CurrentUser } | { status: 'error'; message: string }

function AuthGate() {
  const [state, setState] = useState<State>({ status: 'loading' })

  const refresh = useCallback(() => {
    loadCurrentUser()
      .then((user) => setState(user ? { status: 'in', user } : { status: 'out' }))
      .catch((e: Error) => setState({ status: 'error', message: e.message }))
  }, [])
  useEffect(refresh, [refresh])

  const signOut = async () => {
    await backend.auth.signOut()
    setState({ status: 'out' })
  }

  if (state.status === 'loading') return <p style={{ padding: 20 }}>Loading…</p>
  if (state.status === 'error') return <p style={{ padding: 20 }}>{state.message}</p>
  if (state.status === 'out') return <AuthScreen onDone={refresh} />
  return <Main key={state.user.id} user={state.user} onSignOut={signOut} />
}

export default function App() {
  if (!isBackendConfigured) {
    return <p style={{ padding: 20 }}>The backend is not configured. Deploy through Amplify, or run `aws amplifygen3 local run` locally.</p>
  }
  return <AuthGate />
}
