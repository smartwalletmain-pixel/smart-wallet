import { Button } from '../../components/Button'
import { TextField } from '../../components/TextField'
import { PasswordField } from '../../components/PasswordField'
import { WalletLogo } from '../../components/WalletLogo'
import { postAuth } from '../../services/postAuth'
import { useRequest } from '../registration/useRequest'

export function LoginPage({ onLogin }: { onLogin: (session: {token: string, expiresAt: string}) => void }) {
  const { run, busy, error } = useRequest()
  return <main className="auth"><section className="authBox">
    <WalletLogo />
    <h1>Iniciá sesión</h1>
    <p>Entrá a tu billetera multimoneda.</p>
    <form noValidate onSubmit={event => {
      event.preventDefault()
      const credentials = Object.fromEntries(new FormData(event.currentTarget))
      void run(async () => onLogin(await postAuth('login', credentials)))
    }}>
      <TextField label="Usuario" name="email" type="email" placeholder="nombre@ejemplo.com" autoComplete="username" />
      <PasswordField current />
      {error && <p role="alert">{error}</p>}
      <Button type="submit" disabled={busy}>{busy ? 'Ingresando…' : 'Iniciar sesión'}</Button>
    </form>
    <Button variant="link" disabled={busy} onClick={() => { location.hash = 'registro' }}>¿No tenés cuenta? Registrate</Button>
    <Button variant="link" disabled={busy} onClick={() => { location.hash = 'retomar' }}>Retomar registro</Button>
  </section></main>
}
