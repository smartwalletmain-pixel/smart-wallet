import { getDatabase } from '../../config/getDatabase.ts'

export async function readPortfolio(userId: string) {
  const db = getDatabase()
  const [wallets, countries] = await db.$transaction([
    db.wallet.findMany({ where: { user_id: userId }, orderBy: { created_at: 'asc' },
      select: { id: true, status: true, currency_code: true, alias: true, cvu: true, balance: true,
        rel_currency_code: { select: { name: true } } } }),
    db.country.findMany({ orderBy: { name: 'asc' }, select: { code: true, name: true, currency_code: true } }),
  ])
  return { wallets, countries }
}
