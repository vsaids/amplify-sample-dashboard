import type { AppData } from './data'

export interface Milestone {
  date: string
  title: string
}

const addDays = (iso: string, n: number) => {
  const d = new Date(iso + 'T12:00:00')
  d.setDate(d.getDate() + n)
  return d.toISOString().slice(0, 10)
}

// Auto-generated milestones from the target/due/delivery date; guidance is general.
export function autoMilestones(data: AppData): Milestone[] {
  const { phase, targetDate } = data.profile
  const male = data.kind === 'male'
  if (!targetDate) return []
  const out: Milestone[] = []
  if (phase === 'preconception') {
    if (male) {
      out.push({ date: addDays(targetDate, -90), title: 'Start sperm-health habits (sperm renews ~3 months)' })
      out.push({ date: addDays(targetDate, -60), title: 'Semen analysis & baseline blood work' })
    } else {
      out.push({ date: addDays(targetDate, -90), title: 'Start prenatal vitamin / folic acid' })
      out.push({ date: addDays(targetDate, -60), title: 'Preconception visit & baseline labs' })
    }
    out.push({ date: addDays(targetDate, -30), title: 'Review vaccinations & medications' })
    out.push({ date: targetDate, title: 'Target conception window opens' })
  } else if (phase === 'pregnancy') {
    const wk = (w: number, title: string) => out.push({ date: addDays(targetDate, (w - 40) * 7), title: `Week ${w}: ${title}` })
    if (male) {
      wk(12, 'Attend first-trimester ultrasound if possible')
      wk(20, 'Anatomy scan')
      wk(28, 'Get Tdap/flu vaccines; sign up for childbirth class')
      wk(36, 'Hospital bag and car seat ready')
    } else {
      wk(8, 'First prenatal visit & labs')
      wk(12, 'Dating scan / optional NIPT')
      wk(20, 'Anatomy scan')
      wk(26, 'Glucose tolerance test')
      wk(28, 'Tdap vaccine window opens')
      wk(36, 'Group B strep test')
    }
    out.push({ date: targetDate, title: 'Due date' })
  } else {
    out.push({ date: targetDate, title: 'Delivery date' })
    out.push({ date: addDays(targetDate, 14), title: male ? 'Check in on partner mood & recovery' : 'Postpartum check-in (by 3 weeks)' })
    out.push({ date: addDays(targetDate, 42), title: male ? 'Partner 6-week checkup' : '6-week postpartum visit' })
    out.push({ date: addDays(targetDate, 84), title: male ? 'Schedule your own checkup' : '12-week visit: recheck iron, thyroid, vitamin D' })
  }
  return out
}
