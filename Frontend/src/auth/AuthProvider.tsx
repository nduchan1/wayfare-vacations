import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getMe, type Session } from '../api'
import { ApiError, errorMessage, setSessionExpiredHandler, tokenStore } from '../api/client'
import { ErrorPanel } from '../components/Feedback'
import type { User } from '../types'
import { AuthContext } from './context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [checking, setChecking] = useState(() => tokenStore.get() !== null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  const signIn = useCallback((session: Session) => {
    tokenStore.set(session.token)
    setUser(session.user)
  }, [])

  const signOut = useCallback(() => {
    tokenStore.clear()
    setUser(null)
  }, [])

  useEffect(() => setSessionExpiredHandler(signOut), [signOut])

  // All tabs share one login, so the others start again when it changes.
  useEffect(() => tokenStore.onChangeInOtherTab(() => window.location.reload()), [])

  // Restores the session after the page is refreshed.
  useEffect(() => {
    if (!tokenStore.get()) return
    let current = true
    getMe()
      .then((me) => current && setUser(me))
      .catch((err: unknown) => {
        if (current && !(err instanceof ApiError && err.status === 401)) setError(errorMessage(err))
      })
      .finally(() => current && setChecking(false))
    return () => {
      current = false
    }
  }, [attempt])

  const value = useMemo(() => ({ user, signIn, signOut }), [user, signIn, signOut])

  if (checking) return <div className="splash" role="status" aria-label="Loading" />
  if (error) {
    const retry = () => {
      setError('')
      setChecking(true)
      setAttempt((n) => n + 1)
    }
    return (
      <main className="page">
        <ErrorPanel message={error} onRetry={retry} />
      </main>
    )
  }
  return <AuthContext value={value}>{children}</AuthContext>
}
