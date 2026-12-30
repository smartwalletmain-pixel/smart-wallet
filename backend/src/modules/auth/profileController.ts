import type { RequestHandler } from 'express'

export const profileController: RequestHandler = (_req, res) => {
  res.json(res.locals.user)
}
