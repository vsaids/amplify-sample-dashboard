import { useCallback, useEffect, useState } from 'react'
import { adminApi, type AdminUser } from '../../backend/session'

export function AdminUsers({ currentUserId }: { currentUserId: string }) {
  const [users, setUsers] = useState<AdminUser[] | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')

  const load = useCallback(() => {
    adminApi.listUsers().then((u) => { setUsers(u); setError('') }).catch((e: Error) => setError(e.message))
  }, [])
  useEffect(load, [load])

  const run = async (id: string, action: () => Promise<void>) => {
    setBusy(id)
    try { await action(); load() } catch (e) { setError((e as Error).message) } finally { setBusy('') }
  }

  return (
    <section className="card">
      <h2>Users</h2>
      <p className="muted">A disabled account can still sign in but cannot read or save any data. Admins can manage users but cannot see other users' health data.</p>
      {error && <div className="banner">{error}</div>}
      {!users ? <p>Loading…</p> : (
        <div className="table-scroll">
          <table>
            <thead><tr><th>Username</th><th>Email</th><th>Status</th><th>Role</th><th>Joined</th><th></th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.username}</td>
                  <td>{u.email}</td>
                  <td>{u.enabled ? 'Active' : 'Disabled'}</td>
                  <td>{u.isAdmin ? 'Admin' : 'User'}</td>
                  <td className="muted">{u.createdAt.slice(0, 10)}</td>
                  <td>
                    {u.id === currentUserId ? <span className="muted">You</span> : (
                      <>
                        <button disabled={busy === u.id} onClick={() => run(u.id, () => adminApi.setEnabled(u.id, !u.enabled))}>{u.enabled ? 'Disable' : 'Enable'}</button>{' '}
                        <button disabled={busy === u.id} onClick={() => run(u.id, () => adminApi.setAdmin(u.id, !u.isAdmin))}>{u.isAdmin ? 'Remove admin' : 'Make admin'}</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
