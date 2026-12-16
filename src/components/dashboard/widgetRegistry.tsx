import type { WidgetDef } from './widgets'
import {
  BloodSugar, Bp, ChecklistWidget, Cycle, Ejaculation, Insights, LatestLabs, Sleep, Status, Supplements, Upcoming, Weight,
} from './widgets'

export const WIDGETS: WidgetDef[] = [
  { id: 'status', title: 'Status', render: (p) => <Status {...p} /> },
  { id: 'insights', title: 'Insights', wide: true, render: (p) => <Insights {...p} /> },
  { id: 'upcoming', title: 'Upcoming milestones', render: (p) => <Upcoming {...p} /> },
  { id: 'checklist', title: 'Next checklist items', render: (p) => <ChecklistWidget {...p} /> },
  { id: 'weight', title: 'Weight', render: (p) => <Weight {...p} /> },
  { id: 'bp', title: 'Blood pressure', render: (p) => <Bp {...p} /> },
  { id: 'sleep', title: 'Sleep, mood & energy', render: (p) => <Sleep {...p} /> },
  { id: 'labs', title: 'Latest labs', render: (p) => <LatestLabs {...p} /> },
  { id: 'bloodsugar', title: 'Blood sugar (HbA1c)', render: (p) => <BloodSugar {...p} /> },
  { id: 'supplements', title: 'Supplements (30 days)', render: (p) => <Supplements {...p} /> },
  { id: 'ejac', title: 'Ejaculation', only: 'male', render: (p) => <Ejaculation {...p} /> },
  { id: 'cycle', title: 'Cycle', only: 'female', render: (p) => <Cycle {...p} /> },
]
