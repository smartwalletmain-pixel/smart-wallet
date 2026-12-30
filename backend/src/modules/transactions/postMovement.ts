import type { Prisma } from '../../generated/prisma/client.ts'

export async function postMovement(db: Prisma.TransactionClient, transactionId: string,
  walletId: string, direction: 'DEBIT' | 'CREDIT', amount: Prisma.Decimal) {
  if (!amount.isFinite() || amount.lte(0) || amount.decimalPlaces() > 2) throw new Error('INVALID_AMOUNT')
  const debit = direction === 'DEBIT'
  const [wallet] = await db.wallet.updateManyAndReturn({
    where: { id: walletId, status: 'ACTIVE', ...(debit && { balance: { gte: amount } }) },
    data: { balance: debit ? { decrement: amount } : { increment: amount } },
    select: { balance: true },
  })
  if (!wallet) throw new Error('BALANCE_UNAVAILABLE')
  await db.movement.create({ data: {
    transaction_id: transactionId, wallet_id: walletId, direction, amount,
    balance_before: debit ? wallet.balance.plus(amount) : wallet.balance.minus(amount),
    balance_after: wallet.balance,
  } })
}
