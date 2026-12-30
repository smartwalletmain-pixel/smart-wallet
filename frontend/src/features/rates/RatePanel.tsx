import { useEffect, useState } from 'react'
import { base } from '../../services/postAuth'

type Snapshot = {
  historical: boolean, source: { name: string, website: string },
  quotes: { currency: string, rate: string, date: string }[]
}
const number = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 12 })

export function RatePanel({ token }: { token: string }) {
  const [data, setData] = useState<Snapshot>()
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    async function refresh() {
      try {
        const res = await fetch(base + '/api/v1/rates/refresh', {
          method: 'POST', headers: { Authorization: 'Bearer ' + token },
          cache: 'no-store', signal: AbortSignal.timeout(18000),
        })
        const body = await res.json()
        if (!active) return
        if (res.ok) setData(body)
        else setError(body.error || 'Cotizaciones no disponibles.')
      } catch {
        if (active) setError('No pudimos consultar las cotizaciones.')
      }
    }
    void refresh()
    return () => { active = false }
  }, [token])
  return <section className="walletPanel">
    <h2>Cotizaciones · 1 USD</h2>
    {error ? <p role="alert">{error}</p> : !data ? 'Consultando cotizaciones…' : <>
      {data.historical && <p role="status">Las dos APIs están fuera de servicio. Mostramos la última cotización guardada.</p>}
      {data.quotes.map(q => <div className="walletRow movement" key={q.currency}>
        <div>{q.currency}<small>Actualizado el {q.date.split('-').reverse().join('/')}</small></div>
        <strong>{number.format(Number(q.rate))}</strong>
      </div>)}
      <p className="note">Fuente · <a href={data.source.website} target="_blank" rel="noreferrer">{data.source.name}</a></p>
    </>}
  </section>
}
