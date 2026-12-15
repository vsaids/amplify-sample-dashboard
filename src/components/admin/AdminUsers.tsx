import { useCallback, useEffect, useState } from 'react'
import { adminApi, type AdminUser } from '../../backend/session'

export function AdminUsers() {
  const [users, setUsers] = useState<AdminUser[] | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')

  const load = useCallback(() => {
    adminApi.listUsers().then((u) => { setUsers(u); setError('') }).catch((e: Error) => setError(e.message))
  }, [])
  useEffect(load, [load])

  const run = async (username: string, action: () => Promise<void>) => {
    setBusy(username)
    try { await action(); load() } catch (e) { setError((e as Error).message) } finally { setBusy('') }
  }

  return (
    <section className="card">
      <h2>Users</h2>
      <p className="muted">Disable an account to block sign-in. Admins can manage users but cannot see other users' health data.</p>
      {error && <div className="banner">{error}</div>}
      {!users ? <p>Loading…</p> : (
        <div className="table-scroll">
          <table>
            <thead><tr><th>Username</th><th>Email</th><th>Status</th><th>Role</th><th>Joined</th><th></th></tr></thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.username}>
                  <td>{u.displayName}</td>
                  <td>{u.email}</td>
                  <td>{u.enabled ? u.status : 'DISABLED'}</td>
                  <td>{u.isAdmin ? 'Admin' : 'User'}</td>
                  <td className="muted">{u.createdAt.slice(0, 10)}</td>
                  <td>
                    <button disabled={busy === u.username} onClick={() => run(u.username, () => adminApi.setEnabled(u.username, !u.enabled))}>{u.enabled ? 'Disable' : 'Enable'}</button>{' '}
                    <button disabled={busy === u.username} onClick={() => run(u.username, () => adminApi.setAdmin(u.username, !u.isAdmin))}>{u.isAdmin ? 'Remove admin' : 'Make admin'}</button>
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
