import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'
import { login } from './login.ts'
import { requireSession } from './requireSession.ts'
import { logout } from './logout.ts'

const credentials = z.object({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  password: z.string().min(1).max(128),
})
const limit = rateLimit({ windowMs: 60000, limit: 10, skipSuccessfulRequests: true,
  message: { error: 'Demasiados intentos. Probá en un minuto.' } })

export const sessionRoutes = Router()
sessionRoutes.use((_req, res, next) => { res.set('Cache-Control', 'no-store'); next() })
sessionRoutes.post('/login', limit, async (req, res) => {
  const input = credentials.safeParse(req.body)
  const result = input.success && await login(input.data.email, input.data.password)
  if (!result) res.status(401).json({ error: 'Campos incorrectos' })
  else res.json(result)
})
sessionRoutes.get('/me', requireSession, (_req, res) => res.json(res.locals.user))
sessionRoutes.post('/logout', requireSession, async (_req, res) => {
  await logout(res.locals.sessionId)
  res.sendStatus(204)
})
