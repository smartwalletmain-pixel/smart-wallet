import { createHash } from 'node:crypto'
import { z } from 'zod'
import { Prisma } from '../../generated/prisma/client.ts'
import { getDatabase } from '../../config/getDatabase.ts'
import { lockWallets } from './lockWallets.ts'
import { postMovement } from './postMovement.ts'
import { recordTransfer } from './recordTransfer.ts'

const inputSchema = z.strictObject({
  source: z.uuid().toLowerCase(), destination: z.uuid().toLowerCase(),
  amount: z.string().regex(/^(0|[1-9]\d{0,17})(\.\d{1,2})?$/),
  key: z.string().trim().min(1).max(120),
})

// actor proviene de la sesión autenticada. No aceptar IDs de usuario del formulario.
export async function transferInternal(actor: string, input: z.input<typeof inputSchema>) {
  const { source, destination, amount: value, key } = inputSchema.parse(input)
  const amount = new Prisma.Decimal(value)
  if (amount.lte(0) || source === destination) throw new Error('INVALID_TRANSFER')
  const hash = createHash('sha256').update([source, destination, amount.toFixed(2)].join(':')).digest('hex')
  const identity = { initiated_by: actor, idempotency_key: 'internal:' + key }
  return getDatabase().$transaction(async db => {
    const { from, to } = await lockWallets(db, source, destination)
    if (!from || !to || from.user_id !== actor || from.currency_code !== to.currency_code) {
      throw new Error('INVALID_WALLETS')
    }
    const currency = from.currency_code
    const [tx] = await db.transaction.createManyAndReturn({
      data: [{ ...identity, request_hash: hash, type: 'TRANSFER', status: 'CONFIRMED',
        completed_at: new Date(), currency_code: currency, fee_currency: currency,
        amount, total_amount: amount, description: 'Transferencia interna' }],
      skipDuplicates: true, select: { id: true },
    })
    if (!tx) {
      const existing = await db.transaction.findUniqueOrThrow({
        where: { initiated_by_idempotency_key: identity }, select: { id: true, request_hash: true },
      })
      if (existing.request_hash !== hash) throw new Error('IDEMPOTENCY_CONFLICT')
      return existing.id
    }
    await recordTransfer(db, tx.id, from, to)
    await postMovement(db, tx.id, source, 'DEBIT', amount)
    await postMovement(db, tx.id, destination, 'CREDIT', amount)
    return tx.id
  }, { isolationLevel: 'ReadCommitted' })
}
