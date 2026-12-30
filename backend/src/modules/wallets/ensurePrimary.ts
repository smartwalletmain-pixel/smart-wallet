import { fundPrimary } from '../transactions/fundPrimary.ts'
import type { Prisma } from '../../generated/prisma/client.ts'
import { walletIdentity } from './walletIdentity.ts'

export async function ensurePrimary(db: Prisma.TransactionClient, id: string) {
  const user = await db.user.findUniqueOrThrow({ where: { id },
    select: { country_code: true, rel_country_code: { select: { currency_code: true } } } })
  const currency = user.rel_country_code.currency_code
  const where = { user_id: id, currency_code: currency }
  if (await db.wallet.findUnique({ where: { user_id_currency_code: where }, select: { id: true } })) return

  // El índice único arbitra dos primeros ingresos simultáneos.
  const [wallet] = await db.wallet.createManyAndReturn({
    data: [{ ...where, ...walletIdentity(user.country_code), status: 'ACTIVE' }],
    skipDuplicates: true,
  })
  if (!wallet) {
    await db.wallet.findUniqueOrThrow({ where: { user_id_currency_code: where } })
    return
  }
  await fundPrimary(db, wallet)
}
