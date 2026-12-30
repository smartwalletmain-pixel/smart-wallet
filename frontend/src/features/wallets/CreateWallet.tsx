import { useState } from 'react'
import { Button } from '../../components/Button'
import { useRequest } from '../registration/useRequest'
import type { Country, Portfolio } from './types'
import { walletApi } from './walletApi'

export function CreateWallet({ countries, token, done, cancel }: {
  countries: Country[], token: string, done: (data: Portfolio) => void, cancel: () => void
}) {
  const [country, choose] = useState('')
  const current = countries.find(c => c.code === country)
  const { busy, run, error } = useRequest()
  return <form className="walletPanel" onSubmit={e => {
    e.preventDefault()
    const currency = String(new FormData(e.currentTarget).get('currency'))
    void run(async () => done(await walletApi<Portfolio>(token, '', { country, currency })))
  }}>
    <h2>Nueva billetera</h2>
    <p>Podés tener una por moneda. Las adicionales empiezan en cero.</p>
    <label className="field">País
      <select required value={country} onChange={e => choose(e.target.value)}>
        <option value="">Elegí el país</option>
        {countries.map(c => <option key={c.code} value={c.code}>{c.name} · {c.currency_code}</option>)}
      </select>
    </label>
    <label className="field">Moneda
      <select name="currency" key={country} required disabled={!current} defaultValue="">
        <option value="">Elegí la moneda</option>
        {current && <option value={current.currency_code}>{current.currency_code}</option>}
      </select>
    </label>
    {error && <p role="alert">{error}</p>}
    <Button type="submit" disabled={!current || busy}>{busy ? 'Creando…' : 'Crear billetera'}</Button>
    <Button variant="link" disabled={busy} onClick={cancel}>Cancelar</Button>
  </form>
}
