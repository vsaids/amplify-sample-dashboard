import { get } from 'idb-keyval'
import { api } from './api'
import type { AppData } from '../domain/data'

const PROFILES_KEY = 'health-tracker-profiles'
const dataKey = (id: string) => `health-tracker-data:${id}`

// Copies the first profile's browser data and uploaded files into the backend.
export async function copyBrowserDataToBackend(): Promise<boolean> {
  const list = await get<{ id: string }[]>(PROFILES_KEY)
  const id = list?.[0]?.id
  if (!id) return false
  const data = await get<AppData>(dataKey(id))
  if (!data) return false
  for (const d of data.docs ?? []) {
    const blob = await get<Blob>('file:' + d.id)
    if (blob) await api.putFile(d.id, blob)
  }
  await api.putData('main', JSON.stringify(data))
  return true
}
