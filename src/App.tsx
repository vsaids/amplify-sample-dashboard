import { api } from './backend/api'
import { useAppData } from './backend/store'
import { Checklist, DailyLogView, Documents, Labs, Settings } from './components/views'
import { Dashboard } from './components/dashboard/Dashboard'
import { CalendarView } from './components/calendar/CalendarView'
import { TrackerLayout, type Tab } from './components/layout/TrackerLayout'

function Tracker({ tab }: { tab: Tab }) {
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

export default function App() {
  return (
    <TrackerLayout storageDescription="Private · stored on your home server">
      {(tab) => <Tracker tab={tab} />}
    </TrackerLayout>
  )
}
