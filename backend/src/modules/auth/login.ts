import { verify } from '@node-rs/argon2'
import { getDatabase } from '../../config/getDatabase.ts'
import { hashSecret } from './hashSecret.ts'
import { issueToken, tokenHash } from './sessionToken.ts'

const dummy = hashSecret('unused-password')
export async function login(email: string, password: string) {
  const db = getDatabase()
  const user = await db.user.findUnique({ where: { email },
    select: { id: true, password_hash: true, email_verified: true, status: true } })
  const valid = await verify(user?.password_hash ?? await dummy, password)
  if (!valid || !user?.email_verified || user.status !== 'ACTIVE') return null
  const { token, expiresAt } = await issueToken(user.id)
  await db.$transaction([
    db.session.create({ data: { user_id: user.id, token_hash: tokenHash(token), expires_at: expiresAt } }),
    db.user.update({ where: { id: user.id }, data: { last_login_at: new Date() } }),
  ])
  return { token, expiresAt }
}
