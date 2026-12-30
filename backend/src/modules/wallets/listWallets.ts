import { getDatabase } from '../../config/getDatabase.ts'

export async function listWallets(userId: string) {
  const db = getDatabase()
  const [wallets, countries] = await db.$transaction([
    db.wallet.findMany({ where: { user_id: userId }, orderBy: { created_at: 'asc' },
      select: { id: true, status: true, currency_code: true, alias: true, cvu: true, balance: true,
        rel_currency_code: { select: { name: true } } } }),
    db.country.findMany({ orderBy: { name: 'asc' }, select: { code: true, name: true, currency_code: true } }),
  ])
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
