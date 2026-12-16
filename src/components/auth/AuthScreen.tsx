import { useState, type FormEvent } from 'react'
import { backend } from '../../backend/client'

export function AuthScreen({ onDone }: { onDone: () => void }) {
  const [mode, setMode] = useState<'signIn' | 'signUp'>('signIn')
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const res = mode === 'signUp'
        ? await backend.auth.signUp.email({ email, password, name: username.trim() })
        : await backend.auth.signIn.email({ email, password })
      if (res.error) setError(res.error.message || res.error.code || 'Something went wrong.')
      else onDone()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="card" onSubmit={submit} style={{ maxWidth: 360, margin: '60px auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <h1>Health Tracker</h1>
      <p className="muted">{mode === 'signIn' ? 'Sign in to your account' : 'Create your account'}</p>
      {error && <div className="banner">{error}</div>}
      <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" /></label>
      {mode === 'signUp' && (
        <label>Username<input value={username} onChange={(e) => setUsername(e.target.value)} required autoComplete="username" /></label>
      )}
      <label>Password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} autoComplete={mode === 'signUp' ? 'new-password' : 'current-password'} /></label>
      <button className="on" disabled={busy}>{busy ? 'Please wait…' : mode === 'signIn' ? 'Sign in' : 'Create account'}</button>
      <button type="button" onClick={() => { setMode(mode === 'signIn' ? 'signUp' : 'signIn'); setError('') }}>
        {mode === 'signIn' ? 'Create an account' : 'I already have an account'}
      </button>
    </form>
  )
}
