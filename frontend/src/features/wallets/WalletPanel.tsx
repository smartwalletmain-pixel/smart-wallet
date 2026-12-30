import { useEffect, useState } from 'react'
import { Button } from '../../components/Button'
import { CreateWallet } from './CreateWallet'
import { WalletDetails } from './WalletDetails'
import { Movements } from './Movements'
import { formatBalance } from './formatBalance'
import { walletApi } from './walletApi'
import type { Portfolio } from './types'
import './wallets.css'

export function WalletPanel({ token }: { token: string }) {
  const [data, setData] = useState<Portfolio>()
  const [selected, select] = useState('')
  const [view, show] = useState<'new' | 'data' | 'activity'>('activity')
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    walletApi<Portfolio>(token).then(result => { if (active) setData(result) })
      .catch(err => { if (active) setError(err.message) })
    return () => { active = false }
  }, [token])
  if (error) return <><p role="alert">{error}</p><Button onClick={() => location.reload()}>Reintentar</Button></>
  if (!data) return <p>Cargando billeteras…</p>
  const current = data.wallets.find(w => w.id === selected) ?? data.wallets[0]
  const canAdd = data.available.length > 0
  return <div className="wallets">
    <div className="walletRow"><h2>Mis billeteras</h2>
      {canAdd && <Button variant="link" onClick={() => show('new')}>＋ Agregar</Button>}
    </div>
    <p>Entorno de prueba · Fondos simulados</p>
    <div className="walletRail" aria-label="Mis billeteras" tabIndex={0}>
      {data.wallets.map(w => <article key={w.id} className={current.id === w.id ? 'chosen' : ''}>
        <button className="walletSummary" aria-pressed={current.id === w.id} onClick={() => { select(w.id); show('activity') }}>
          <span className="walletRow"><b>{w.currency}</b><span>{w.name}<small>{w.country}</small></span></span>
          <small>Disponible</small><strong>{formatBalance(w.balance)}</strong>
        </button>
        <div className="walletRow">
          <button disabled title="Próximamente">Enviar</button>
          <button onClick={() => { select(w.id); show('data') }}>Datos</button>
          <button onClick={() => { select(w.id); show('activity') }}>Movimientos</button>
        </div>
      </article>)}
      {canAdd && <button className="walletAdd" onClick={() => show('new')}>＋ Nueva billetera</button>}
    </div>
    {view === 'new' ? <CreateWallet countries={data.available} token={token} cancel={() => show('activity')}
      done={result => {
        const added = result.wallets.find(w => !data.wallets.some(old => old.id === w.id))
        setData(result)
        select(added?.id ?? '')
        show('activity')
        requestAnimationFrame(() => document.querySelector('.walletRail .chosen')?.scrollIntoView({ block: 'nearest', inline: 'center' }))
      }} /> : current && <>
        {view === 'data' && <WalletDetails key={'details-' + current.id} wallet={current} />}
        <Movements key={current.id} wallet={current} token={token} />
      </>}
  </div>
}
