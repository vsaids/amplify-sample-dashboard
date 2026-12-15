import { Amplify } from 'aws-amplify'
import { getCurrentUser } from 'aws-amplify/auth'
import { generateClient } from 'aws-amplify/data'
import { downloadData, remove, uploadData } from 'aws-amplify/storage'
import type { Schema } from '../../amplify/data/resource'

const outputs = Object.values(import.meta.glob('../../amplify_outputs.json', { eager: true, import: 'default' }))[0]
if (outputs) Amplify.configure(outputs as Parameters<typeof Amplify.configure>[0])
export const isAmplifyConfigured = Boolean(outputs)

export const client = generateClient<Schema>()

const userKey = async (key: string) => `${(await getCurrentUser()).userId}:${key}`

const readDoc = async (key: string) => {
  const { data, errors } = await client.models.Doc.get({ key: await userKey(key) })
  if (errors?.length) throw new Error(errors[0].message)
  return data?.body ?? null
}

const writeDoc = async (key: string, body: string) => {
  const scopedKey = await userKey(key)
  const { data: existing, errors } = await client.models.Doc.get({ key: scopedKey })
  if (errors?.length) throw new Error(errors[0].message)
  const res = existing
    ? await client.models.Doc.update({ key: scopedKey, body })
    : await client.models.Doc.create({ key: scopedKey, body })
  if (res.errors?.length) throw new Error(res.errors[0].message)
}

const path = (id: string) => ({ identityId }: { identityId?: string }) => {
  if (!identityId) throw new Error('Authenticated storage identity is unavailable.')
  return `files/${identityId}/${id}`
}

export const api = {
  getData: async <T>(id: string) => {
    const body = await readDoc(`data-${id}`)
    return body ? (JSON.parse(body) as T) : null
  },
  putData: (id: string, body: string) => writeDoc(`data-${id}`, body),
  putFile: async (id: string, blob: Blob) => {
    await uploadData({ path: path(id), data: blob, options: { contentType: blob.type || 'application/octet-stream' } }).result
  },
  getFile: async (id: string) => {
    try {
      return await (await downloadData({ path: path(id) }).result).body.blob()
    } catch {
      return undefined
    }
  },
  deleteFile: async (id: string) => {
    await remove({ path: path(id) })
  },
}
