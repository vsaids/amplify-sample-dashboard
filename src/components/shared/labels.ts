import type { Phase } from '../../domain/data'

export const PHASE_LABEL: Record<Phase, string> = {
  preconception: 'Preconception',
  pregnancy: 'Pregnancy',
  postpartum: 'Postpartum',
}

export const flagLabel = (f: 'low' | 'high' | 'ok') =>
  f === 'low' ? '? Low' : f === 'high' ? '? High' : 'In range'
