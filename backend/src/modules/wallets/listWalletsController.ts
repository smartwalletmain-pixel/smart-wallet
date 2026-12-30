import type { RequestHandler } from 'express'
import { listWallets } from './listWallets.ts'

export const listWalletsController: RequestHandler = async (_req, res) => {
  res.json(await listWallets(res.locals.user.id))
}
