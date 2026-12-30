import { getDatabase } from '../../config/getDatabase.ts'
import { walletIdentity } from './walletIdentity.ts'

export async function createWallet(userId: string, country: string, currency: string) {
  const db = getDatabase()
  const match = await db.country.findUnique({ where: { code: country } })
  if (match?.currency_code !== currency) return 'invalid'
  const result = await db.wallet.createMany({ data: [{
    user_id: userId, currency_code: currency, status: 'ACTIVE', ...walletIdentity(country),
  }], skipDuplicates: true })
  return result.count ? 'created' : 'duplicate'
}
