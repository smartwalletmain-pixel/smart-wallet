import { getDatabase } from '../../config/getDatabase.ts'

export async function walletMovements(userId: string, id: string) {
  const wallet = await getDatabase().wallet.findFirst({
    where: { id, user_id: userId, status: 'ACTIVE' },
    select: { via_Movement_wallet_id: {
      orderBy: [{ created_at: 'desc' }, { id: 'desc' }], take: 20,
      select: { id: true, created_at: true, amount: true, direction: true,
        rel_transaction_id: { select: { description: true, type: true } } },
    } },
  })
  return wallet?.via_Movement_wallet_id.map(m => ({
    id: m.id, date: m.created_at, amount: m.amount.toFixed(2), direction: m.direction,
    description: m.rel_transaction_id.description || m.rel_transaction_id.type,
  }))
}
