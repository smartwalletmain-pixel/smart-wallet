import { sessionRoutes } from './modules/auth/sessionRoutes.ts'
import { walletRoutes } from './modules/wallets/walletRoutes.ts'
import { rateRoutes } from './modules/rates/rateRoutes.ts'
import express, { type ErrorRequestHandler } from 'express'
import { registrationRoutes } from './modules/auth/registrationRoutes.ts'
import helmet from 'helmet'
import cors from 'cors'
import { rateLimit } from 'express-rate-limit'

export const app = express()
if (process.env.RAILWAY_ENVIRONMENT) app.set('trust proxy', 1)
app.use(helmet())
const frontend = process.env.FRONTEND_ORIGIN || 'http://localhost:5173'
app.use(cors({ origin: [frontend] }))
app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'smart-wallet' }))
app.use(rateLimit({ windowMs: 60000, limit: 120 }))
app.use(express.json({ limit: '100kb' }))
app.use('/api/v1/auth', registrationRoutes, sessionRoutes)
app.use('/api/v1/wallets', walletRoutes)
app.use('/api/v1/rates', rateRoutes)
app.use((_req, res) => res.status(404).json({ error: 'Ruta inexistente' }))

const errors: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) return next(err)
  const status = [400, 413, 415].includes(err.status) ? err.status : 500
  res.status(status).json({ error: status === 500 ? 'Error interno' : 'Solicitud inválida' })
}
app.use(errors)
