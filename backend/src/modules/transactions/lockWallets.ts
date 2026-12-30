import type { Prisma } from '../../generated/prisma/client.ts'

export async function lockWallets(db: Prisma.TransactionClient, source: string, destination: string) {
  // Siempre en orden de UUID, incluso para transferencias en sentido inverso.
  await db.$queryRaw`SELECT id FROM wallets
    WHERE id IN (${source}::uuid, ${destination}::uuid) ORDER BY id FOR UPDATE`
  const wallets = await db.wallet.findMany({
    where: { id: { in: [source, destination] }, status: 'ACTIVE',
      rel_user_id: { status: 'ACTIVE', email_verified: true } },
    select: { id: true, user_id: true, currency_code: true, cvu: true, alias: true,
      rel_user_id: { select: { first_name: true, last_name: true } } },
  })
  return { from: wallets.find(w => w.id === source), to: wallets.find(w => w.id === destination) }
}
