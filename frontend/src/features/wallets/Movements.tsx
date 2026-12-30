import { useEffect, useState } from 'react'
import { walletApi } from './walletApi'
import { formatBalance } from './formatBalance'
import type { Wallet, Movement } from './types'

export function Movements({ wallet, token }: { wallet: Wallet, token: string }) {
  const [rows, setRows] = useState<Movement[]>()
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    walletApi<Movement[]>(token, '/' + wallet.id + '/movements')
      .then(data => { if (active) setRows(data) })
      .catch(err => { if (active) setError(err.message) })
    return () => { active = false }
  }, [token, wallet.id])
  return <section className="walletPanel"><h2>Últimos movimientos · {wallet.currency}</h2>
    {error ? <p role="alert">{error}</p> : !rows ? 'Cargando…' : !rows.length ? 'Todavía no hay movimientos.' :
      rows.map(row => <div className="walletRow movement" key={row.id}>
        <div>{row.description}<small>{new Date(row.date).toLocaleDateString('es-AR')}</small></div>
        <strong>{row.direction === 'CREDIT' ? '+' : '−'}{formatBalance(row.amount)}</strong>
      </div>)}
  </section>
}
