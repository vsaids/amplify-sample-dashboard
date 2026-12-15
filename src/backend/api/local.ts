async function call(path: string, init?: RequestInit) {
  return fetch('/api' + path, { credentials: 'same-origin', ...init })
}

const jsonInit = (method: string, body: string): RequestInit => ({ method, headers: { 'Content-Type': 'application/json' }, body })

export const localApi = {
  getData: async <T>(id: string) => {
    const r = await call(`/data/${id}`)
    return r.ok ? ((await r.json()) as T) : null
  },
  putData: async (id: string, body: string) => {
    const r = await call(`/data/${id}`, jsonInit('PUT', body))
    if (!r.ok) throw new Error('save failed')
  },
  deleteData: async (id: string) => { await call(`/data/${id}`, { method: 'DELETE' }) },
  putFile: async (id: string, blob: Blob) => {
    const r = await call(`/files/${id}`, { method: 'PUT', headers: { 'Content-Type': blob.type || 'application/octet-stream' }, body: blob })
    if (!r.ok) throw new Error('upload failed')
  },
  getFile: async (id: string) => {
    const r = await call(`/files/${id}`)
    return r.ok ? await r.blob() : undefined
  },
  deleteFile: async (id: string) => { await call(`/files/${id}`, { method: 'DELETE' }) },
}
