import { useState } from 'react'
import { TextField } from '../../components/TextField'
import { Button } from '../../components/Button'
import { postAuth } from '../../services/postAuth'
import { useRequest } from './useRequest'
import { savePending, type PendingRegistration } from './savePending'

export function VerifyEmailForm({ pending, onVerified }: { pending: PendingRegistration, onVerified: () => void }) {
  const { busy, error, run } = useRequest()
  const [sent, setSent] = useState(pending.sent)
  const [notice, setNotice] = useState('')
  return <form onSubmit={e => {
    e.preventDefault()
    const code = new FormData(e.currentTarget).get('code')
    void run(async () => {
      await postAuth('verify-email', { id: pending.id, code })
      onVerified()
    })
  }}>
    <h1>{sent ? 'Revisá tu correo' : 'Verificación pendiente'}</h1>
    <p>{sent ? 'Ingresá el código de 6 dígitos que te enviamos. Vence en 10 minutos.' : 'Tu cuenta quedó pendiente. No pudimos enviar el código. Pedí otro para continuar.'}</p>
    {sent && <TextField name="code" label="Código de verificación" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} placeholder="000000" />}
    {error ? <p role="alert">{error}</p> : notice && <p role="status">{notice}</p>}
    {sent && <Button type="submit" disabled={busy}>Verificar correo</Button>}
    <Button variant={sent ? 'link' : 'primary'} disabled={busy} onClick={() => run(async () => {
      await postAuth('resend-code', { id: pending.id })
      setSent(true)
      savePending({ ...pending, sent: true })
      setNotice('Enviamos un código nuevo.')
    })}>Reenviar código</Button>
  </form>
}
