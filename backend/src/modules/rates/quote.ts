import { z } from 'zod'
export const symbols = ['ARS', 'BRL', 'EUR'] as const
export const price = z.number().positive().min(0.000000000001).max(1e12)
export type Quote = { quote_code: typeof symbols[number], rate: number, quoted_at: Date }

export async function fetchJson(url: string): Promise<unknown> {
  const result = await fetch(url, { signal: AbortSignal.timeout(4500) })
  if (!result.ok) throw new Error('Proveedor no disponible')
  return result.json()
}
