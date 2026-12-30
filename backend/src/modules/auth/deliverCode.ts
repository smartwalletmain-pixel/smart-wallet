import { sendVerification } from '../../integrations/email/sendVerification.ts'
import { getDatabase } from '../../config/getDatabase.ts'
import { verificationFailure } from '../../integrations/email/verificationFailure.ts'

export async function deliverCode(user: { id: string, email: string }, code: string, hash: string) {
  try {
    await sendVerification(user.email, code)
    return true
  } catch (error) {
    console.warn('verification_delivery_failed', verificationFailure(error))
    await getDatabase().user.updateMany({
      where: { id: user.id, verification_hash: hash, status: 'PENDING' },
      data: { verification_hash: null, verification_sent_at: null, verification_expires_at: null },
    })
    return false
  }
}
