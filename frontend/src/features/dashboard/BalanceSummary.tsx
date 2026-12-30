import { useState } from 'react'
import type { useRates } from '../rates/useRates'
import type { Wallet } from '../wallets/types'
import { formatBalance } from '../wallets/formatBalance'
import { consolidate } from './consolidate'
import './dashboard.css'

type Props = { wallets: Wallet[], rates: ReturnType<typeof useRates>, hidden: boolean, toggle: () => void }

export function BalanceSummary({ wallets, rates, hidden, toggle }: Props) {
  const [reference, setReference] = useState(wallets[0]?.currency ?? 'USD')
  const { amount, dates, missing } = consolidate(wallets, reference, rates.data?.quotes ?? [])
  const waiting = !rates.data && !rates.error
  return <section className="totalCard" aria-label="Balance consolidado">
    <div className="totalBar">
      <span>Balance consolidado</span>
      <select aria-label="Moneda de referencia" value={reference} onChange={e => setReference(e.target.value)}>
        {['ARS','USD','EUR','BRL'].map(code => <option key={code}>{code}</option>)}
      </select>
      <button onClick={toggle} aria-label={hidden ? 'Mostrar saldos' : 'Ocultar saldos'}>
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>
          {hidden && <path d="M3 3L21 21"/>}
        </svg>
      </button>
    </div>
    <output aria-label="Saldo total">{hidden ? '••••' : amount === null ? '—' : reference + ' ' + formatBalance(amount)}</output>
    <small>Valor informativo. Tus fondos siguen en su moneda original.</small>
    {amount === null ? <small>{!wallets.length ? 'Sin billeteras activas' : waiting ? 'Buscando cotizaciones…' :
      'Total no disponible. Falta cotización para ' + missing.join(', ') + '.'}</small> :
      dates.length > 0 && <small>{rates.data?.historical ? 'Histórico' : 'Cotización'} · {rates.data?.source.name} · {dates.map(d => d.split('-').reverse().join('/')).join(', ')}</small>}
  </section>
}
