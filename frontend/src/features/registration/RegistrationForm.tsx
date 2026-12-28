import { TextField } from '../../components/TextField'
import { PasswordField } from '../../components/PasswordField'
import { Button } from '../../components/Button'
import { CountryField } from './CountryField'
import { useRequest } from './useRequest'
import { postAuth } from '../../services/postAuth'
import type { PendingRegistration } from './savePending'

export function RegistrationForm({ onCreated }: { onCreated: (p: PendingRegistration) => void }) {
  const { busy, error, run } = useRequest()
  return <form onSubmit={e => {
    e.preventDefault()
    const fields = Object.fromEntries(new FormData(e.currentTarget))
    void run(async () => {
      const { id, currency, sent } = await postAuth('register', fields)
      onCreated({ id, currency, sent })
    })
  }}>
    <h1>Creá tu cuenta</h1>
    <p>Te lleva menos de un minuto.</p>
    <div className="names">
      <TextField name="firstName" label="Nombre" autoComplete="given-name" placeholder="Ivo" maxLength={80} />
      <TextField name="lastName" label="Apellido" autoComplete="family-name" placeholder="Martínez" maxLength={80} />
    </div>
    <TextField name="email" label="Email" type="email" autoComplete="email" placeholder="ivo@ejemplo.com" maxLength={254} />
    <CountryField />
    <TextField name="documentNumber" label="Documento ficticio" autoComplete="off" placeholder="Ej. DEMO12345"
      pattern="[a-zA-Z0-9]{5,20}" title="Usá de 5 a 20 letras o números ficticios, sin espacios" />
    <PasswordField />
    {error && <p role="alert">{error}</p>}
    <Button type="submit" disabled={busy}>{busy ? 'Creando cuenta…' : 'Crear cuenta'}</Button>
    <p className="note">Proyecto académico · Usá un documento inventado y una contraseña exclusiva para esta demo.</p>
  </form>
}
