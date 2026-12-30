import type { RequestHandler } from 'express'
import { getDatabase } from '../../config/getDatabase.ts'
import { readSubject, tokenHash } from './sessionToken.ts'

export const requireSession: RequestHandler = async (req, res, next) => {
  const token = req.headers.authorization?.match(/^Bearer (\S+)$/i)?.[1] ?? ''
  const id = token && await readSubject(token)
  const session = id && await getDatabase().session.findFirst({
    where: { user_id: id, token_hash: tokenHash(token), revoked_at: null,
      expires_at: { gt: new Date() }, rel_user_id: { status: 'ACTIVE', email_verified: true } },
    select: { id: true, rel_user_id: { select: { id: true, first_name: true, email: true } } },
  })
  if (!session) {
    res.status(401).json({ error: 'Volvé a iniciar sesión.' })
    return
  }
  res.locals.sessionId = session.id
  res.locals.user = session.rel_user_id
  next()
}
