import type { RequestHandler } from 'express'
import { walletMovements } from './walletMovements.ts'
import { z } from 'zod'

export const walletMovementsController: RequestHandler = async (req, res) => {
  const id = z.uuid().safeParse(req.params.id)
  const movements = id.success && await walletMovements(res.locals.user.id, id.data)
  if (!movements) res.status(404).json({ error: 'Billetera no disponible.' })
  else res.json(movements)
}
