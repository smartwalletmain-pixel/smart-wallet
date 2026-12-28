import { verify } from '@node-rs/argon2'
import { getDatabase } from '../../config/getDatabase.ts'

export async function resumeRegistration(email: string, password: string) {
  const user = await getDatabase().user.findUnique({
    where: { email },
    select: { id: true, status: true, password_hash: true, verification_sent_at: true,
      rel_country_code: { select: { currency_code: true } } },
  })
  if (!user || user.status !== 'PENDING' || !await verify(user.password_hash, password)) return null
  return { id: user.id, currency: user.rel_country_code.currency_code, sent: !!user.verification_sent_at }
}
