import type { Snapshot } from './useRates'
const number = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 12 })

export function RatePanel({ data, error }: { data?: Snapshot, error: string }) {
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
