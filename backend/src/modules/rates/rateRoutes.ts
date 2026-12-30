import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { requireSession } from '../auth/requireSession.ts'
import { refreshRates } from './refreshRates.ts'
import { rateHistory } from './rateHistory.ts'

export const rateRoutes = Router()
rateRoutes.use((_req, res, next) => { res.set('Cache-Control', 'no-store'); next() }, requireSession)
rateRoutes.get('/history', async (_req, res) => { res.json(await rateHistory()) })
rateRoutes.post('/refresh', rateLimit({ windowMs: 60000, limit: 10 }), async (_req, res) => {
  const latest = await refreshRates()
  if (latest) res.json(latest)
  else res.status(503).json({ error: 'Las dos APIs fallaron y todavía no hay cotizaciones guardadas.' })
})
