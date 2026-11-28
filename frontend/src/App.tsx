import { useEffect, useState } from 'react'
import { ApiError, clearToken, getMe, getToken } from './api'
import type { User } from './api'
import LoginForm from './LoginForm'

function App() {
  const [loggedIn, setLoggedIn] = useState<boolean>(() => getToken() !== null)
  const [user, setUser] = useState<User | null>(null)
  const [error, setError] = useState<string | null>(null)

  function handleLogout() {
    clearToken()
    setUser(null)
    setLoggedIn(false)
  }

  useEffect(() => {
    if (!loggedIn) return
    getMe()
      .then((me) => setUser(me))
      .catch((err: unknown) => {
        if (err instanceof ApiError && err.status === 401) {
          clearToken()
          setUser(null)
          setLoggedIn(false)
        } else {
          setError('Could not load your account')
        }
      })
  }, [loggedIn])

  return (
    <main>
      <h1>Task Tracker</h1>
      {!loggedIn ? (
        <LoginForm onLoggedIn={() => setLoggedIn(true)} />
      ) : (
        <>
          <p>{user ? `Logged in as ${user.email}` : 'Loading...'}</p>
          {error && <p role="alert">{error}</p>}
          <button onClick={handleLogout}>Log out</button>
        </>
      )}
    </main>
  )
}

export default App