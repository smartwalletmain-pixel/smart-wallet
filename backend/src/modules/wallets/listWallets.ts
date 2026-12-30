import { readPortfolio } from './readPortfolio.ts'

export async function listWallets(userId: string) {
  const { wallets, countries } = await readPortfolio(userId)
  const used = new Set(wallets.map(w => w.currency_code))
  return {
    wallets: wallets.filter(w => w.status === 'ACTIVE').map(w => ({
      id: w.id, alias: w.alias, cvu: w.cvu, balance: w.balance.toFixed(2),
      currency: w.currency_code, name: w.rel_currency_code.name,
      country: countries.find(c => c.code === w.alias.split('.')[1]?.toUpperCase())?.name,
    })),
    available: countries.filter(c => !used.has(c.currency_code)),
  }
}
