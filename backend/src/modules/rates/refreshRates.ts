import { frankfurter } from './frankfurter.ts'
import { exchangeRate } from './exchangeRate.ts'
import { saveBatch } from './saveBatch.ts'
import { rateHistory } from './rateHistory.ts'
import type { Quote } from './quote.ts'

const providers = [
  { name: 'Frankfurter', website: 'https://frankfurter.dev/', priority: 1, read: frankfurter },
  { name: 'ExchangeRate-API', website: 'https://www.exchangerate-api.com/', priority: 2, read: exchangeRate },
]

async function refresh() {
  for (const { read, ...source } of providers) {
    const requested = new Date()
    let quotes: Quote[] | undefined
    try {
      const result = await read()
      if (result.every(q => q.quoted_at.getTime() <= Date.now())) quotes = result
    } catch {
      // Un fallo del proveedor no debe ocultar errores de persistencia.
    }
    await saveBatch(source, requested, quotes)
    if (quotes) return { ...((await rateHistory(1))[0]), historical: false }
  }
  const [last] = await rateHistory(1)
  return last ? { ...last, historical: true } : null
}

let inFlight: ReturnType<typeof refresh> | undefined
export function refreshRates() {
  return inFlight ??= refresh().finally(() => { inFlight = undefined })
}
