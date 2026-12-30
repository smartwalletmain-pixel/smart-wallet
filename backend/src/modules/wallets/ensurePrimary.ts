import { createHash } from 'node:crypto'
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
    data: [{ ...where, ...walletIdentity(user.country_code), status: 'ACTIVE', balance: 1000 }],
    skipDuplicates: true,
  })
  if (!wallet) {
    await db.wallet.findUniqueOrThrow({ where: { user_id_currency_code: where } })
    return
  }
  const key = 'initial-local-' + id
  const tx = await db.transaction.create({ data: {
    initiated_by: id, type: 'FUNDING', status: 'CONFIRMED', completed_at: new Date(),
    currency_code: currency, fee_currency: currency, amount: 1000, total_amount: 1000,
    description: 'Saldo inicial simulado', idempotency_key: key,
    request_hash: createHash('sha256').update(key + currency + ':1000').digest('hex'),
  } })
  await db.movement.create({ data: { transaction_id: tx.id, wallet_id: wallet.id,
    direction: 'CREDIT', amount: 1000, balance_before: 0, balance_after: 1000 } })
}
