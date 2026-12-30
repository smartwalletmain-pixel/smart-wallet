import { Router } from 'express'
import { requireSession } from '../auth/requireSession.ts'
import { listWalletsController } from './listWalletsController.ts'
import { createWalletController } from './createWalletController.ts'
import { walletMovementsController } from './walletMovementsController.ts'

export const walletRoutes = Router()
walletRoutes.use((_req, res, next) => { res.set('Cache-Control', 'no-store'); next() }, requireSession)
walletRoutes.get('/', listWalletsController)
walletRoutes.post('/', createWalletController)
walletRoutes.get('/:id/movements', walletMovementsController)
