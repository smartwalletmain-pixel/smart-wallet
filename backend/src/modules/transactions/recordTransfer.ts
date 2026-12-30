import type { Prisma } from '../../generated/prisma/client.ts'

type Account = { id: string, cvu: string, alias: string, rel_user_id: { first_name: string, last_name: string } }

export async function recordTransfer(db: Prisma.TransactionClient, id: string, from: Account, to: Account) {
  await db.transfer.create({ data: {
    transaction_id: id, source_wallet_id: from.id, destination_wallet_id: to.id,
    sender_first_name: from.rel_user_id.first_name, sender_last_name: from.rel_user_id.last_name,
    sender_cvu: from.cvu, sender_alias: from.alias, sender_bank: 'Smart Wallet',
    recipient_first_name: to.rel_user_id.first_name, recipient_last_name: to.rel_user_id.last_name,
    recipient_account: to.cvu, recipient_alias: to.alias, recipient_bank: 'Smart Wallet',
  } })
}
