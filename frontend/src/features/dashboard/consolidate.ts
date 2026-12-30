import type { Snapshot } from '../rates/useRates'
import type { Wallet } from '../wallets/types'

// Las tasas de PostgreSQL tienen hasta 12 decimales. Mantener la fracción hasta el redondeo final.
export function consolidate(wallets: Pick<Wallet, 'currency' | 'balance'>[], reference: string, quotes: Snapshot['quotes']) {
  const dates = new Set<string>()
  const missing = new Set<string>()
  function units(currency: string) {
    if (currency === 'USD') return 10n ** 12n
    const quote = quotes.find(q => q.currency === currency)
    if (quote && /^\d+(\.\d{1,12})?$/.test(quote.rate)) {
      const [integer, decimal = ''] = quote.rate.split('.')
      const rate = BigInt(integer + decimal.padEnd(12, '0'))
      if (rate > 0n) {
        dates.add(quote.date)
        return rate
      }
    }
    missing.add(currency)
    return 0n
  }
  let numerator = 0n
  let denominator = 1n
  for (const wallet of wallets) {
    const cents = BigInt(wallet.balance.replace('.', ''))
    if (!cents) continue
    if (wallet.currency === reference) {
      numerator += cents * denominator
      continue
    }
    const from = units(wallet.currency)
    const to = units(reference)
    if (!from || !to) continue
    numerator = numerator * from + cents * to * denominator
    denominator *= from
  }
  if (missing.size || !wallets.length) return { missing: [...missing], amount: null, dates: [] }
  const total = (numerator + denominator / 2n) / denominator
  return { missing: [], amount: String(total / 100n) + '.' + String(total % 100n).padStart(2, '0'), dates: [...dates].sort() }
}
