import { useState } from 'react'
import type { FormEvent } from 'react'
import { ApiError, login, register } from './api'

type Props = { onLoggedIn: () => void }

export default function LoginForm({ onLoggedIn }: Props) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setBusy(true)
    try {
      if (mode === 'register') await register(email, password)
      await login(email, password)
      onLoggedIn()
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : 'Could not reach the server',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="panel auth-form" onSubmit={handleSubmit}>
      <h2>{mode === 'login' ? 'Log in' : 'Create an account'}</h2>

      <label className="field">
        Email
        <input
          className="text-input"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
        />
      </label>

      <label className="field">
        Password
        <input
          className="text-input"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={mode === 'register' ? 8 : undefined}
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
        />
      </label>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <button className="button" type="submit" disabled={busy}>
        {busy ? 'Please wait' : mode === 'login' ? 'Log in' : 'Create account'}
      </button>

      <button
        className="link-button"
        type="button"
        onClick={() => {
          setMode(mode === 'login' ? 'register' : 'login')
          setError(null)
        }}
      >
        {mode === 'login'
          ? 'New here? Create an account'
          : 'Already registered? Log in'}
      </button>
    </form>
  )
}