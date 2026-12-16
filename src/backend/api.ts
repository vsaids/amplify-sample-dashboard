import { backend, fail } from './client'

const MAX_FILE_BYTES = 8 * 1024 * 1024

const userId = async () => {
  const { data } = await backend.auth.getSession()
  const id = data.session?.user.id
  if (!id) throw new Error('Not signed in.')
  return id
}

const toDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })

export const api = {
  getData: async <T>(id: string) => {
    const { data, error } = await backend.from('docs').select('body').eq('key', `data-${id}`).maybeSingle()
    fail(error)
    const body = (data as { body: string } | null)?.body
    return body ? (JSON.parse(body) as T) : null
  },
  putData: async (id: string, body: string) => {
    const { error } = await backend
      .from('docs')
      .upsert({ owner_id: await userId(), key: `data-${id}`, body, updated_at: new Date().toISOString() }, { onConflict: 'owner_id,key' })
    fail(error)
  },
  putFile: async (id: string, blob: Blob) => {
    if (blob.size > MAX_FILE_BYTES) throw new Error('Files must be 8 MB or smaller.')
    const { error } = await backend
      .from('files')
      .upsert({ owner_id: await userId(), id, content_type: blob.type || 'application/octet-stream', data: await toDataUrl(blob) }, { onConflict: 'owner_id,id' })
    fail(error)
  },
  getFile: async (id: string) => {
    try {
      const { data, error } = await backend.from('files').select('data').eq('id', id).maybeSingle()
      fail(error)
      const url = (data as { data: string } | null)?.data
      return url ? await (await fetch(url)).blob() : undefined
    } catch {
      return undefined
    }
  },
  deleteFile: async (id: string) => {
    const { error } = await backend.from('files').delete().eq('id', id)
    fail(error)
  },
}
