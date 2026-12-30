import { useState } from 'react'
import { Button } from './Button'

export function PasswordField({ current = false }: { current?: boolean }) {
  const [visible, setVisible] = useState(false)
  return <div className="field">
    <label htmlFor="password">Contraseña</label>
    <div className="password">
      <input required type={visible ? 'text' : 'password'} id="password" name="password"
        placeholder={current ? 'Tu contraseña' : '8+ caracteres con un número'} maxLength={128}
        autoComplete={current ? 'current-password' : 'new-password'}
        {...(!current && { minLength: 8, pattern: '(?=.*[0-9])(?=.*\\p{L}).*', title: 'Usá 8 caracteres o más con letras y números' })} />
      <Button variant="link" aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        aria-pressed={visible} onClick={() => setVisible(!visible)}>
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>
          {visible && <path d="M3 3L21 21"/>}
        </svg>
      </Button>
    </div>
  </div>
}
