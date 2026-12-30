import type { RequestHandler } from 'express'
import { createWallet } from './createWallet.ts'
import { z } from 'zod'

import { listWallets } from './listWallets.ts'

const input = z.strictObject({ country: z.string().length(2), currency: z.string().length(3) })
export const createWalletController: RequestHandler = async (req, res) => {
  const body = input.safeParse(req.body)
  const id = res.locals.user.id
  const result = body.success ? await createWallet(id, body.data.country, body.data.currency) : 'invalid'
  if (result === 'invalid') res.status(422).json({ error: 'Elegí un país y su moneda.' })
  else if (result === 'duplicate') res.status(409).json({ error: 'Ya tenés esa moneda.' })
  else res.status(201).json(await listWallets(id))
}
