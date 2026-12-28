import { getDatabase } from '../../config/getDatabase.ts'
import { createVerification } from './createVerification.ts'
import { deliverCode } from './deliverCode.ts'

export async function resendCode(id: string) {
  const db = getDatabase()
  const { code, fields } = await createVerification()
  const [user] = await db.user.updateManyAndReturn({
    where: { id, status: 'PENDING', OR: [
      { verification_sent_at: null }, { verification_sent_at: { lte: new Date(Date.now() - 60000) } },
    ] },
    data: fields, select: { id: true, email: true },
  })
  if (!user) return 'limited'
  return await deliverCode(user, code, fields.verification_hash) ? 'sent' : 'failed'
}
