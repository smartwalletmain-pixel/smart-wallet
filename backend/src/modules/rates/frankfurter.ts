import { z } from 'zod'
import { symbols, price, fetchJson, type Quote } from './quote.ts'

const schema = z.array(z.object({
  base: z.literal('USD'), quote: z.enum(symbols), date: z.iso.date(), rate: price,
})).length(3)

export async function frankfurter(): Promise<Quote[]> {
  const rows = schema.parse(await fetchJson('https://api.frankfurter.dev/v2/rates?base=USD&quotes=ARS,BRL,EUR'))
  return symbols.map(quote_code => {
    const row = rows.find(r => r.quote === quote_code)
    if (!row) throw new Error('Par ausente')
    return { quote_code, rate: row.rate, quoted_at: new Date(row.date) }
  })
}
