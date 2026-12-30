import { z } from 'zod'
import { symbols, price, fetchJson, type Quote } from './quote.ts'

const schema = z.object({
  result: z.literal('success'), base_code: z.literal('USD'), time_last_update_unix: z.int().positive(),
  rates: z.object({ ARS: price, EUR: price, BRL: price }),
})

export async function exchangeRate(): Promise<Quote[]> {
  const data = schema.parse(await fetchJson('https://open.er-api.com/v6/latest/USD'))
  const quoted_at = new Date(data.time_last_update_unix * 1000)
  return symbols.map(quote_code => ({ quote_code, rate: data.rates[quote_code], quoted_at }))
}
