import { useEffect, useState } from 'react'
import { Button } from '../../components/Button'
import { WalletLogo } from '../../components/WalletLogo'
import { WalletPanel } from '../wallets/WalletPanel'
import { RatePanel } from '../rates/RatePanel'
import { sessionRequest } from '../../services/sessionRequest'
import { useRequest } from '../registration/useRequest'

type Profile = { first_name: string, email: string }
export function AccountPage({ token, onExit }: { token: string, onExit: () => void }) {
  const [user, setUser] = useState<Profile>()
  const [failed, setFailed] = useState(false)
  const { run, busy, error } = useRequest()
  useEffect(() => {
    let active = true
    async function load() {
      try {
        const response = await sessionRequest('me', token)
        if (response.status === 401) { if (active) onExit(); return }
        const profile = await response.json()
        if (active) setUser(profile)
      } catch { if (active) setFailed(true) }
    }
    void load()
    return () => { active = false }
  }, [token, onExit])
  return <main className="auth account"><section className="authBox">
    <WalletLogo />
    {user ? <>
      <h1>¡Hola, {user.first_name}!</h1>
      <p style={{ overflowWrap: 'anywhere' }}>{user.email}</p>
      <WalletPanel token={token} />
      <RatePanel token={token} />
    </> : failed ? <>
      <p role="alert">No pudimos cargar tu cuenta.</p>
      <Button variant="link" onClick={() => location.reload()}>Reintentar</Button>
    </> : <p role="status">Verificando sesión…</p>}
    {error && <p role="alert">No se pudo cerrar la sesión. Volvé a intentar.</p>}
    <Button variant="link" disabled={busy} onClick={() => run(async () => {
      await sessionRequest('logout', token)
      onExit()
    })}>Cerrar sesión</Button>
  </section></main>
}
