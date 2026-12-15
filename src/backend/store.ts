import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from './api'
import { copyBrowserDataToBackend } from './migrate'
import { defaultData, type AppData } from '../domain/data'

export const DATA_ID = 'main'

function mergeData(d: AppData | null): AppData {
  const base = defaultData()
  return d
    ? { ...base, ...d, kind: base.kind, profile: { ...base.profile, ...d.profile }, config: { ...base.config, ...d.config } }
    : base
}

export function useAppData() {
  const [data, setData] = useState<AppData | null>(null)
  const [error, setError] = useState('')
  const loaded = useRef(false)
  const skipSave = useRef(false)
  const pending = useRef(0)
  const queue = useRef<Promise<unknown>>(Promise.resolve())
  const latest = useRef<AppData | null>(null)

  useEffect(() => {
    let alive = true
    ;(async () => {
      let d = await api.getData<AppData>(DATA_ID)
      // First run on the backend: bring over data saved in this browser, if any
      if (!d && (await copyBrowserDataToBackend().catch(() => false))) d = await api.getData<AppData>(DATA_ID)
      if (!alive) return
      setData(mergeData(d))
      loaded.current = true
    })().catch(() => setError('Could not reach the server.'))
    return () => { alive = false }
  }, [])

  // Saves run one at a time so older edits can't overwrite newer ones
  useEffect(() => {
    latest.current = data
    if (!data || !loaded.current) return
    if (skipSave.current) { skipSave.current = false; return }
    const body = JSON.stringify(data)
    pending.current += 1
    queue.current = queue.current
      .then(() => api.putData(DATA_ID, body))
      .then(() => setError(''))
      .catch(() => setError('Could not save to the server. Recent changes may be lost.'))
      .finally(() => { pending.current -= 1 })
  }, [data])

  // Pick up edits made from another device
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState !== 'visible' || pending.current > 0 || !loaded.current) return
      api.getData<AppData>(DATA_ID).then((d) => {
        if (!d || pending.current > 0) return
        const next = mergeData(d)
        if (JSON.stringify(next) !== JSON.stringify(latest.current)) {
          skipSave.current = true
          setData(next)
        }
      }).catch(() => {})
    }
    const timer = setInterval(refresh, 20000)
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [])

  const update = useCallback((fn: (d: AppData) => AppData) => setData((d) => (d ? fn(d) : d)), [])
  return { data, error, update, replace: setData }
}
