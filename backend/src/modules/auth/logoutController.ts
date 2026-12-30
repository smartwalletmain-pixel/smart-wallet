import type { RequestHandler } from 'express'
import { logout } from './logout.ts'

export const logoutController: RequestHandler = async (_req, res) => {
  await logout(res.locals.sessionId)
  res.sendStatus(204)
}
