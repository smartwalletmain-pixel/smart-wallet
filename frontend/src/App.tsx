import { ServerStatus } from './ServerStatus'
import { RegistrationPage } from './features/registration/RegistrationPage'

import { useCallback, useEffect, useState } from 'react'
import { LoginPage } from './features/session/LoginPage'
import { AccountPage } from './features/session/AccountPage'
import { storageKey } from './features/registration/savePending'

const key = 'smart-wallet.session'
type Session = { token: string, expiresAt: string }

export function App() {
  const [route, setRoute] = useState(location.hash)
  const [session, setSession] = useState<Session | null>(() => {
    try { return JSON.parse(sessionStorage.getItem(key) || 'null') }
    catch { return null }
  })
  const exit = useCallback(() => {
    sessionStorage.removeItem(key)
    setSession(null)
    location.hash = 'login'
  }, [])
  useEffect(() => {
    const change = () => setRoute(location.hash)
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  useEffect(() => {
    if (!session) return
    const timer = setTimeout(exit, Date.parse(session.expiresAt) - Date.now())
    return () => clearTimeout(timer)
  }, [session, exit])
  if (route === '#estado') return <ServerStatus />
  if (session) return <AccountPage token={session.token} onExit={exit} />
  if (route === '#registro' || route === '#retomar') return <RegistrationPage key={route} />
  return <LoginPage onLogin={value => {
    sessionStorage.setItem(key, JSON.stringify(value))
    sessionStorage.removeItem(storageKey)
    setSession(value)
    location.hash = 'cuenta'
  }} />
}
