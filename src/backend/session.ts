import { backend, fail } from './client'

export interface CurrentUser {
  id: string
  email: string
  username: string
  isAdmin: boolean
  enabled: boolean
}

interface ProfileRow {
  id: string
  email: string
  username: string
  is_admin: boolean
  enabled: boolean
  created_at: string
}

const COLUMNS = 'id, email, username, is_admin, enabled, created_at'

const toUser = (p: ProfileRow): CurrentUser => ({
  id: p.id,
  email: p.email,
  username: p.username,
  isAdmin: p.is_admin && p.enabled,
  enabled: p.enabled,
})

// Returns null when signed out. Creates the profile row on first sign-in.
export async function loadCurrentUser(): Promise<CurrentUser | null> {
  const { data: sessionData } = await backend.auth.getSession()
  const user = sessionData.session?.user
  if (!user) return null

  const read = async () => {
    const { data, error } = await backend.from('profiles').select(COLUMNS).eq('id', user.id).maybeSingle()
    fail(error)
    return data as ProfileRow | null
  }

  let profile = await read()
  if (!profile) {
    const email = user.email ?? ''
    await backend.from('profiles').insert({ email, username: user.name || email.split('@')[0] })
    profile = await read()
  }
  if (!profile) throw new Error('Could not load your profile.')
  return toUser(profile)
}

export interface AdminUser {
  id: string
  username: string
  email: string
  enabled: boolean
  isAdmin: boolean
  createdAt: string
}

const update = async (id: string, changes: { enabled?: boolean; is_admin?: boolean }) => {
  const { data, error } = await backend.from('profiles').update(changes).eq('id', id).select('id')
  fail(error)
  if (!(data as unknown[] | null)?.length) throw new Error('Update was not allowed.')
}

export const adminApi = {
  listUsers: async (): Promise<AdminUser[]> => {
    const { data, error } = await backend.from('profiles').select(COLUMNS).order('created_at')
    fail(error)
    return ((data ?? []) as ProfileRow[]).map((p) => ({
      id: p.id,
      username: p.username,
      email: p.email,
      enabled: p.enabled,
      isAdmin: p.is_admin,
      createdAt: p.created_at,
    }))
  },
  setEnabled: (id: string, enabled: boolean) => update(id, { enabled }),
  setAdmin: (id: string, admin: boolean) => update(id, { is_admin: admin }),
}
