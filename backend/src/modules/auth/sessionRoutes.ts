import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { loginController } from './loginController.ts'
import { profileController } from './profileController.ts'
import { requireSession } from './requireSession.ts'
import { logoutController } from './logoutController.ts'

const limit = rateLimit({ windowMs: 60000, limit: 10, skipSuccessfulRequests: true,
  message: { error: 'Demasiados intentos. Probá en un minuto.' } })

export const sessionRoutes = Router()
sessionRoutes.use((_req, res, next) => { res.set('Cache-Control', 'no-store'); next() })
sessionRoutes.post('/login', limit, loginController)
sessionRoutes.get('/me', requireSession, profileController)
sessionRoutes.post('/logout', requireSession, logoutController)
