import { fetchAuthSession, fetchUserAttributes } from 'aws-amplify/auth'
import { useEffect, useState } from 'react'
import { client } from './api'

export interface CurrentUser {
  email: string
  username: string
  isAdmin: boolean
}

export function useCurrentUser() {
  const [user, setUser] = useState<CurrentUser | null>(null)
  useEffect(() => {
    ;(async () => {
      const [session, attrs] = await Promise.all([fetchAuthSession(), fetchUserAttributes()])
      const groups = session.tokens?.accessToken.payload['cognito:groups']
      setUser({
        email: attrs.email ?? '',
        username: attrs.preferred_username ?? attrs.email ?? '',
        isAdmin: Array.isArray(groups) && groups.includes('admin'),
      })
    })().catch(() => setUser({ email: '', username: '', isAdmin: false }))
  }, [])
  return user
}

export interface AdminUser {
  username: string
  email: string
  displayName: string
  status: string
  enabled: boolean
  isAdmin: boolean
  createdAt: string
}

function check<T>(res: { data: T | null; errors?: { message: string }[] }): T {
  if (res.errors?.length) throw new Error(res.errors[0].message)
  return res.data as T
}

export const adminApi = {
  listUsers: async (): Promise<AdminUser[]> => {
    const rows = check(await client.queries.adminListUsers()) ?? []
    return rows.filter((r): r is NonNullable<typeof r> => r != null).map((r) => ({
      username: r.username,
      email: r.email ?? '',
      displayName: r.displayName ?? '',
      status: r.status ?? '',
      enabled: r.enabled,
      isAdmin: r.isAdmin,
      createdAt: r.createdAt ?? '',
    }))
  },
  setEnabled: async (username: string, enabled: boolean) => { check(await client.mutations.adminSetUserEnabled({ username, enabled })) },
  setAdmin: async (username: string, admin: boolean) => { check(await client.mutations.adminSetUserAdmin({ username, admin })) },
}
