import { Router } from 'express'
import { z } from 'zod'
import { requireSession } from '../auth/requireSession.ts'
import { listWallets } from './listWallets.ts'
import { createWallet } from './createWallet.ts'
import { walletMovements } from './walletMovements.ts'

const input = z.strictObject({ country: z.string().length(2), currency: z.string().length(3) })
export const walletRoutes = Router()
walletRoutes.use((_req, res, next) => { res.set('Cache-Control', 'no-store'); next() }, requireSession)
walletRoutes.get('/', async (_req, res) => {
  res.json(await listWallets(res.locals.user.id))
})
walletRoutes.post('/', async (req, res) => {
  const body = input.safeParse(req.body)
  const id = res.locals.user.id
  const result = body.success ? await createWallet(id, body.data.country, body.data.currency) : 'invalid'
  if (result === 'invalid') res.status(422).json({ error: 'Elegí un país y su moneda.' })
  else if (result === 'duplicate') res.status(409).json({ error: 'Ya tenés esa moneda.' })
  else res.status(201).json(await listWallets(id))
})
walletRoutes.get('/:id/movements', async (req, res) => {
  const id = z.uuid().safeParse(req.params.id)
  const movements = id.success && await walletMovements(res.locals.user.id, id.data)
  if (!movements) res.status(404).json({ error: 'Billetera no disponible.' })
  else res.json(movements)
})
