import { useState } from 'react'
import { WalletLogo } from '../../components/WalletLogo'
import { RegistrationForm } from './RegistrationForm'
import { VerifyEmailForm } from './VerifyEmailForm'
import './registration.css'

import { ResumeRegistrationForm } from './ResumeRegistrationForm'
import { Button } from '../../components/Button'
import { savePending, storageKey, type PendingRegistration } from './savePending'

export function RegistrationPage() {
  const [pending, setPending] = useState<PendingRegistration | null>(() => JSON.parse(sessionStorage.getItem(storageKey) || 'null'))
  const [verified, setVerified] = useState(false)
  const [resume, setResume] = useState(location.hash === '#retomar')
  function remember(value: PendingRegistration) {
    savePending(value)
    setPending(value)
  }
  return <main className="auth"><section className="authBox">
    <WalletLogo />
    {!pending ? <>
      {resume ? <ResumeRegistrationForm onResume={remember} /> : <RegistrationForm onCreated={remember} />}
      <Button variant="link" onClick={() => setResume(!resume)}>{resume ? 'Volver al registro' : 'Retomar registro'}</Button>
    </> : verified ? <div role="status">
      <h1>¡Cuenta verificada!</h1>
      <p>Tu correo está confirmado. Tu moneda principal es {pending.currency}.</p>
    </div> : <VerifyEmailForm pending={pending} onVerified={() => {
      sessionStorage.removeItem(storageKey)
      setVerified(true)
    }} />}
    {pending && !verified && <Button variant="link" onClick={() => {
      sessionStorage.removeItem(storageKey)
      setPending(null)
      setResume(false)
    }}>Volver al registro</Button>}
    <Button variant={verified ? 'primary' : 'link'} onClick={() => { location.hash = 'login' }}>Iniciar sesión</Button>
  </section></main>
}
