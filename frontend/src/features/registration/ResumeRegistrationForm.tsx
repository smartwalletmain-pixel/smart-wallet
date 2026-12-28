import { TextField } from '../../components/TextField'
import { Button } from '../../components/Button'
import { useRequest } from './useRequest'
import { postAuth } from '../../services/postAuth'
import type { PendingRegistration } from './savePending'

export function ResumeRegistrationForm({ onResume }: { onResume: (pending: PendingRegistration) => void }) {
  const { busy, error, run } = useRequest()
  return <form onSubmit={e => {
    e.preventDefault()
    const fields = Object.fromEntries(new FormData(e.currentTarget))
    void run(async () => onResume(await postAuth('resume-registration', fields)))
  }}>
    <h1>Retomá el registro</h1>
    <p>Ingresá los datos que usaste al crear tu cuenta.</p>
    <TextField name="email" label="Email" type="email" autoComplete="email" />
    <TextField name="password" label="Contraseña" type="password" autoComplete="current-password" />
    {error && <p role="alert">{error}</p>}
    <Button disabled={busy} type="submit">Continuar</Button>
  </form>
}
