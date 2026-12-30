import { verify } from '@node-rs/argon2'
import { ensurePrimary } from '../wallets/ensurePrimary.ts'
import { getDatabase } from '../../config/getDatabase.ts'

export async function verifyEmail(id: string, code: string) {
  const db = getDatabase()
  const user = await db.user.findUnique({ where: { id }, select: { verification_hash: true } })
  if (!user?.verification_hash) return false
  const where = { id, verification_hash: user.verification_hash, status: 'PENDING' as const,
    verification_expires_at: { gt: new Date() } }
  const attempt = await db.user.updateMany({
    where: { ...where, verification_attempts: { lt: 5 } },
    data: { verification_attempts: { increment: 1 } },
  })
  if (!attempt.count || !await verify(user.verification_hash, code)) return false
  return db.$transaction(async tx => {
    const result = await tx.user.updateMany({
      where: { ...where, verification_expires_at: { gt: new Date() } },
      data: { email_verified: true, status: 'ACTIVE', verification_hash: null,
        verification_expires_at: null, verification_sent_at: null, verification_attempts: 0 },
    })
    if (!result.count) return false
    await ensurePrimary(tx, id)
    return true
  })
}
