import { useEffect, useState } from 'react'
import { base } from '../../services/postAuth'

export type Snapshot = {
  historical: boolean, source: { name: string, website: string },
  quotes: { currency: string, rate: string, date: string }[]
}

export function useRates(token: string) {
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
  return { data, error }
}
