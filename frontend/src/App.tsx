import { useCallback, useEffect, useState } from 'react'
import { ApiError, clearToken, getMe, getToken } from './api'
import type { User } from './api'
import LoginForm from './LoginForm'
import Tasks from './Tasks'

function App() {
  const [loggedIn, setLoggedIn] = useState<boolean>(() => getToken() !== null)
  const [user, setUser] = useState<User | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleLogout = useCallback(() => {
    clearToken()
    setUser(null)
    setLoggedIn(false)
  }, [])

  useEffect(() => {
    if (!loggedIn) return
    getMe()
      .then((me) => setUser(me))
      .catch((err: unknown) => {
        if (err instanceof ApiError && err.status === 401) {
          handleLogout()
        } else {
          setError('Could not load your account')
        }
      })
  }, [loggedIn, handleLogout])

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
          <Tasks onUnauthorized={handleLogout} />
        </>
      )}
    </main>
  )
}

export default App