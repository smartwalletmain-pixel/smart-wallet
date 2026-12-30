import { useState } from 'react'
import { Button } from '../../components/Button'
import type { Wallet } from './types'

export function WalletDetails({ wallet }: { wallet: Wallet }) {
  const [message, setMessage] = useState('')
  const text = ['Smart Wallet · Cuenta simulada · ' + wallet.currency, 'Alias ' + wallet.alias, 'CVU ' + wallet.cvu].join('\n')
  async function copy(share: boolean) {
    try {
      if (share && navigator.share) await navigator.share({ text })
      else {
        await navigator.clipboard.writeText(text)
        setMessage('Datos copiados')
      }
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) setMessage('Seleccioná los datos y copialos manualmente.')
    }
  }
  return <section className="walletPanel">
    <h2>Datos para recibir {wallet.currency}</h2>
    <dl>{[['Alias', wallet.alias], ['CVU ficticio', wallet.cvu], ['ID de billetera', wallet.id]].map(([name,value]) =>
      <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
    <div className="walletRow">
      <Button onClick={() => copy(false)}>Copiar datos</Button>
      <Button variant="link" onClick={() => copy(true)}>Compartir</Button>
    </div>
    {message && <span role="status">{message}</span>}
  </section>
}
