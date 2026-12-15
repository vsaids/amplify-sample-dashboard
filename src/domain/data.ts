export type Kind = 'female' | 'male'
export type Phase = 'preconception' | 'pregnancy' | 'postpartum'

export interface Profile {
  birthYear: number
  phase: Phase
  targetDate: string // planned conception / due date / delivery date depending on phase
  heightCm?: number
}

export interface DailyLog {
  date: string
  weightKg?: number
  sys?: number
  dia?: number
  restingHr?: number
  bbtC?: number
  sleepHrs?: number
  mood?: number
  energy?: number
  waterL?: number
  exerciseMin?: number
  period?: boolean
  ejac?: number
  notes?: string
  symptoms: string[]
  supplements: string[]
}

export interface LabResult {
  id: string
  date: string
  marker: string
  value: number
}

export interface DocMeta {
  id: string
  name: string
  date: string
  category: string
  type: string
  size: number
}

export interface TaskItem {
  id: string
  phase: Phase
  text: string
  done: boolean
  custom?: boolean
}

export interface CalEvent {
  id: string
  date: string
  title: string
  kind: 'appointment' | 'milestone' | 'other'
  done?: boolean
}

export type InsightCat = 'labs' | 'vitals' | 'sleep' | 'weight' | 'nutrition' | 'cycle' | 'fertility' | 'mood'
export const INSIGHT_CATS: { id: InsightCat; label: string }[] = [
  { id: 'labs', label: 'Lab results' }, { id: 'vitals', label: 'Blood pressure' }, { id: 'sleep', label: 'Sleep' },
  { id: 'weight', label: 'Weight & BMI' }, { id: 'nutrition', label: 'Supplements' }, { id: 'cycle', label: 'Cycle & ovulation' },
  { id: 'fertility', label: 'Fertility guidance' }, { id: 'mood', label: 'Mood' },
]

export interface DashboardConfig {
  widgets: { id: string; enabled: boolean }[]
  insightCats: InsightCat[]
  sleepTarget: number
  supplementTarget: number
  supplementPlan?: Record<string, { dose: string; perWeek: number }>
}

export interface AppData {
  kind: Kind
  events: CalEvent[]
  config: DashboardConfig
  profile: Profile
  logs: DailyLog[]
  labs: LabResult[]
  docs: DocMeta[]
  tasks: TaskItem[]
}

export const SYMPTOMS = [
  'Nausea', 'Fatigue', 'Headache', 'Cramps', 'Spotting', 'Bloating', 'Breast tenderness',
  'Back pain', 'Swelling', 'Heartburn', 'Insomnia', 'Anxiety', 'Low mood', 'Dizziness',
  'Hair loss', 'Night sweats', 'Constipation',
]

export const SUPPLEMENTS = ['Folic acid / Folate', 'Prenatal vitamin', 'Vitamin D', 'Omega-3 / DHA', 'Iron', 'Choline', 'Iodine']
export const MALE_SUPPLEMENTS = ['Multivitamin', 'Vitamin D', 'Zinc', 'CoQ10', 'Vitamin C', 'Omega-3 / DHA', 'Folate']
export const supplementsFor = (k: Kind) => (k === 'male' ? MALE_SUPPLEMENTS : SUPPLEMENTS)
export const MALE_SYMPTOMS = ['Fatigue', 'Headache', 'Back pain', 'Insomnia', 'Anxiety', 'Low mood', 'Low libido', 'Dizziness', 'Hair loss', 'Night sweats']
export const symptomsFor = (k: Kind) => (k === 'male' ? MALE_SYMPTOMS : SYMPTOMS)

export interface MarkerDef {
  name: string
  unit: string
  low?: number
  high?: number
  note: string
  only?: Kind
  male?: { low?: number; high?: number }
}

// General adult reference ranges; labs differ, so always defer to the ranges on your report.
export const MARKERS: MarkerDef[] = [
  { name: 'Hemoglobin', unit: 'g/dL', low: 12, high: 15.5, male: { low: 13.5, high: 17.5 }, note: 'Anemia lowers oxygen delivery; pregnancy threshold is ~11 g/dL.' },
  { name: 'Ferritin', unit: 'ng/mL', low: 30, high: 200, male: { low: 30, high: 400 }, note: 'Iron stores; aim for 30+ before conceiving.' },
  { name: 'Vitamin D (25-OH)', unit: 'ng/mL', low: 30, high: 100, note: 'Supports bone and immune health.' },
  { name: 'Vitamin B12', unit: 'pg/mL', low: 300, high: 900, note: 'Important for neural development.' },
  { name: 'Folate (serum)', unit: 'ng/mL', low: 5.9, high: 24, note: 'Prevents neural tube defects.' },
  { name: 'TSH', unit: 'mIU/L', low: 0.4, high: 2.5, note: 'Preconception target is often under 2.5.' },
  { name: 'Free T4', unit: 'ng/dL', low: 0.8, high: 1.8, note: 'Thyroid hormone.' },
  { name: 'Fasting glucose', unit: 'mg/dL', low: 70, high: 99, note: 'Screens for diabetes risk.' },
  { name: 'HbA1c', unit: '%', low: 4, high: 5.6, note: '3-month average glucose.' },
  { name: 'Total cholesterol', unit: 'mg/dL', high: 200, note: 'Rises naturally in pregnancy.' },
  { name: 'LDL', unit: 'mg/dL', high: 100, note: '' },
  { name: 'HDL', unit: 'mg/dL', low: 50, male: { low: 40 }, note: '' },
  { name: 'Triglycerides', unit: 'mg/dL', high: 150, note: '' },
  { name: 'AMH', unit: 'ng/mL', low: 1, high: 4,   note: 'Ovarian reserve marker.', only: 'female' },
    { name: 'FSH (day 3)', unit: 'mIU/mL', low: 3, high: 10, note: 'Ovarian reserve marker.', only: 'female' },
    { name: 'Estradiol (day 3)', unit: 'pg/mL', low: 20, high: 80, note: '', only: 'female' },
    { name: 'Prolactin', unit: 'ng/mL', low: 4, high: 25, note: 'High levels can disrupt ovulation.', only: 'female' },
    { name: 'Progesterone (mid-luteal)', unit: 'ng/mL', low: 10, note: 'Confirms ovulation (~7 days after).', only: 'female' },
    { name: 'hCG', unit: 'mIU/mL', note: 'Pregnancy hormone; should roughly double every 48-72h early on.', only: 'female' },
    { name: 'Testosterone (total)', unit: 'ng/dL', low: 300, high: 1000, note: 'Low levels can affect sperm production and libido.', only: 'male' },
    { name: 'LH', unit: 'mIU/mL', low: 1.5, high: 9.3, note: '', only: 'male' },
    { name: 'FSH (male)', unit: 'mIU/mL', low: 1.5, high: 12.4, note: 'High FSH can suggest impaired sperm production.', only: 'male' },
    { name: 'Semen volume', unit: 'mL', low: 1.4, note: 'WHO 2021 lower reference limit.', only: 'male' },
    { name: 'Sperm concentration', unit: 'M/mL', low: 16, note: 'WHO 2021 lower reference limit.', only: 'male' },
    { name: 'Total motility', unit: '%', low: 42, note: 'WHO 2021 lower reference limit.', only: 'male' },
    { name: 'Normal morphology', unit: '%', low: 4, note: 'WHO 2021 lower reference limit.', only: 'male' },
  { name: 'Platelets', unit: 'K/uL', low: 150, high: 400, note: '' },
  { name: 'WBC', unit: 'K/uL', low: 4, high: 11, note: '' },
  { name: 'Creatinine', unit: 'mg/dL', low: 0.5, high: 1.1, male: { low: 0.7, high: 1.3 }, note: 'Kidney function.' },
  { name: 'ALT', unit: 'U/L', high: 35, note: 'Liver function.' },
  { name: 'Vitamin B6', unit: 'ng/mL', low: 5, high: 50, note: '' },
  { name: 'MCH', unit: 'pg', low: 26.6, high: 33, note: 'Low MCH goes with iron-deficiency anemia.' },
  { name: 'Chloride', unit: 'mmol/L', low: 96, high: 106, note: 'Electrolyte balance.' },
  { name: 'CO2 (bicarbonate)', unit: 'mmol/L', low: 20, high: 29, note: 'Electrolyte balance.' },
  { name: 'Magnesium', unit: 'mg/dL', low: 1.7, high: 2.2, note: '' },
]

export const rangeText = (m: MarkerDef | undefined, k: Kind) => {
  if (!m) return '–'
  const r = markerRange(m, k)
  if (r.low !== undefined && r.high !== undefined) return `–`
  if (r.low !== undefined) return `≥ ${r.low}`
  if (r.high !== undefined) return `≤ ${r.high}`
  return '–'
}

export const markersFor = (k: Kind) => MARKERS.filter((m) => !m.only || m.only === k)
export const markerRange = (m: MarkerDef, k: Kind) => (k === 'male' && m.male ? m.male : m)

export const DOC_CATEGORIES = ['Blood work', 'Semen analysis', 'Imaging / ultrasound', 'Prescription', 'Doctor notes', 'Insurance', 'Other']

const t = (phase: Phase, text: string): Omit<TaskItem, 'id' | 'done'> => ({ phase, text })

export const DEFAULT_TASKS: Omit<TaskItem, 'id' | 'done'>[] = [
  t('preconception', 'Preconception visit with OB/GYN or PCP'),
  t('preconception', 'Start folic acid / prenatal vitamin (at least 1-3 months before conceiving)'),
  t('preconception', 'Review current medications and supplements with a doctor'),
  t('preconception', 'Check vaccinations (MMR, varicella, Tdap, flu, COVID)'),
  t('preconception', 'Baseline blood work: CBC, ferritin, vitamin D, B12, TSH, glucose/HbA1c'),
  t('preconception', 'Consider carrier screening / genetic counseling'),
  t('preconception', 'Dental checkup'),
  t('preconception', 'Review family history and chronic conditions'),
  t('preconception', 'Cut alcohol and smoking; moderate caffeine (<200 mg/day)'),
  t('preconception', 'Review health insurance and maternity coverage'),
  t('preconception', 'Start tracking cycle length and ovulation'),
  t('pregnancy', 'Confirm pregnancy and schedule first prenatal visit (6-10 weeks)'),
  t('pregnancy', 'First trimester labs: blood type/Rh, CBC, rubella, infection screening'),
  t('pregnancy', 'Dating ultrasound'),
  t('pregnancy', 'Optional genetic screening (NIPT, 10+ weeks)'),
  t('pregnancy', 'Anatomy scan (18-22 weeks)'),
  t('pregnancy', 'Glucose tolerance test (24-28 weeks)'),
  t('pregnancy', 'Tdap and flu vaccines (Tdap at 27-36 weeks)'),
  t('pregnancy', 'Group B strep test (36-37 weeks)'),
  t('pregnancy', 'Plan childbirth class, birth plan, and hospital registration'),
  t('pregnancy', 'Arrange parental leave and pediatrician'),
  t('postpartum', 'Postpartum check-in within 3 weeks, full visit by 12 weeks'),
  t('postpartum', 'Screen for postpartum depression/anxiety (e.g. EPDS)'),
  t('postpartum', 'Recheck iron, thyroid and vitamin D'),
  t('postpartum', 'Blood pressure follow-up if you had preeclampsia or hypertension'),
  t('postpartum', 'Glucose recheck if you had gestational diabetes (4-12 weeks)'),
  t('postpartum', 'Discuss contraception and pelvic floor recovery'),
  t('postpartum', 'Continue prenatal vitamin while breastfeeding'),
]

export const MALE_TASKS: Omit<TaskItem, 'id' | 'done'>[] = [
  t('preconception', 'Preconception checkup with PCP or urologist'),
  t('preconception', 'Semen analysis (count, motility, morphology)'),
  t('preconception', 'Blood work: testosterone, CBC, glucose/HbA1c, lipids, vitamin D'),
  t('preconception', 'Review medications and supplements (e.g. testosterone therapy, steroids) with a doctor'),
  t('preconception', 'Cut smoking, vaping, cannabis and heavy alcohol'),
  t('preconception', 'Avoid prolonged heat exposure (hot tubs, laptop on lap)'),
  t('preconception', 'Check vaccinations (flu, Tdap, MMR, COVID)'),
  t('preconception', 'Consider carrier screening / genetic counseling with partner'),
  t('preconception', 'Healthy weight, regular exercise, 7-9h sleep'),
  t('pregnancy', 'Attend prenatal appointments and ultrasounds when possible'),
  t('pregnancy', 'Get Tdap and flu vaccines before the baby arrives'),
  t('pregnancy', 'Take a childbirth and newborn care class'),
  t('pregnancy', 'Plan parental leave, hospital bag and car seat'),
  t('pregnancy', 'Learn preeclampsia warning signs and when to call the doctor'),
  t('postpartum', 'Watch for signs of postpartum depression/anxiety in your partner and yourself'),
  t('postpartum', 'Share night feeds and household tasks; protect sleep'),
  t('postpartum', 'Partners can get postpartum depression too: seek help if needed'),
  t('postpartum', 'Keep up your own checkups and exercise'),
]

export const defaultConfig = (): DashboardConfig => ({
  widgets: [],
  insightCats: INSIGHT_CATS.map((c) => c.id),
  sleepTarget: 7,
  supplementTarget: 80,
})

export const defaultData = (kind: Kind = 'female'): AppData => ({
  kind,
  events: [],
  config: defaultConfig(),
  profile: { birthYear: new Date().getFullYear() - 33, phase: 'preconception', targetDate: '2027-01-01' },
  logs: [],
  labs: [],
  docs: [],
  tasks: (kind === 'male' ? MALE_TASKS : DEFAULT_TASKS).map((x, i) => ({ ...x, id: `d${i}`, done: false })),
})

export const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

