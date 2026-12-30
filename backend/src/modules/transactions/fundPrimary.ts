import { createHash } from 'node:crypto'
import { Prisma } from '../../generated/prisma/client.ts'
import { postMovement } from './postMovement.ts'

export async function fundPrimary(db: Prisma.TransactionClient,
  wallet: { id: string, user_id: string, currency_code: string }) {
  const key = 'initial-local-' + wallet.user_id
  const currency = wallet.currency_code
  const amount = new Prisma.Decimal('1000')
  const tx = await db.transaction.create({ data: {
    initiated_by: wallet.user_id, type: 'FUNDING', status: 'CONFIRMED', completed_at: new Date(),
    currency_code: currency, fee_currency: currency, amount, total_amount: amount,
    description: 'Saldo inicial simulado', idempotency_key: key,
    request_hash: createHash('sha256').update(key + currency + ':1000').digest('hex'),
  } })
  await postMovement(db, tx.id, wallet.id, 'CREDIT', amount)
}
