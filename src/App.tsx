import { Authenticator } from '@aws-amplify/ui-react'
import '@aws-amplify/ui-react/styles.css'
import { api, isAmplifyConfigured } from './backend/api'
import { useCurrentUser } from './backend/session'
import { useAppData } from './backend/store'
import { AdminUsers } from './components/admin/AdminUsers'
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

function Main({ onSignOut }: { onSignOut: () => void }) {
  const user = useCurrentUser()
  if (!user) return <p style={{ padding: 20 }}>Loading…</p>
  return (
    <TrackerLayout
      storageDescription="Private · stored in your AWS account"
      username={user.username}
      email={user.email}
      isAdmin={user.isAdmin}
      onSignOut={onSignOut}
    >
      {(tab) => (tab === 'Admin' ? (user.isAdmin ? <AdminUsers /> : null) : <Tracker tab={tab} />)}
    </TrackerLayout>
  )
}

const formFields = {
  signUp: {
    email: { order: 1 },
    preferred_username: { order: 2, label: 'Username', placeholder: 'Choose a username', isRequired: true },
    password: { order: 3 },
    confirm_password: { order: 4 },
  },
}

export default function App() {
  if (!isAmplifyConfigured) {
    return <p style={{ padding: 20 }}>Amplify is not configured. Run `npm run sandbox` and restart the app.</p>
  }
  return (
    <Authenticator formFields={formFields}>
      {({ signOut }) => <Main onSignOut={() => signOut?.()} />}
    </Authenticator>
  )
}
